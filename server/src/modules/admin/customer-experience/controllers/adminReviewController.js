import Review from '../../../../models/Review.js';
import ServiceCenter from '../../../../models/ServiceCenter.js';
import ReviewModeration, { MODERATION_STATUSES } from '../models/ReviewModeration.js';

const buildCenterAnalysis = (reviews) => {
  const byCenter = new Map();
  for (const r of reviews) {
    const id = String(r.centerId || 'unknown');
    if (!byCenter.has(id)) {
      byCenter.set(id, {
        centerId: id,
        centerName: r.centerName || 'Service Center',
        totalReviews: 0,
        ratingSum: 0,
        flaggedCount: 0,
      });
    }
    const entry = byCenter.get(id);
    entry.totalReviews += 1;
    entry.ratingSum += Number(r.rating || 0);
    if (r.moderationStatus === 'flagged' || r.moderationStatus === 'hidden') {
      entry.flaggedCount += 1;
    }
  }
  return Array.from(byCenter.values())
    .map((c) => ({
      centerId: c.centerId,
      centerName: c.centerName,
      totalReviews: c.totalReviews,
      avgRating: Math.round((c.ratingSum / c.totalReviews) * 10) / 10,
      flaggedCount: c.flaggedCount,
    }))
    .sort((a, b) => b.avgRating - a.avgRating);
};

const buildRatingTrend = (reviews) => {
  const byMonth = new Map();
  for (const r of reviews) {
    const date = new Date(r.createdAt || Date.now());
    const period = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
    if (!byMonth.has(period)) byMonth.set(period, { period, count: 0, sum: 0 });
    const bucket = byMonth.get(period);
    bucket.count += 1;
    bucket.sum += Number(r.rating || 0);
  }
  return Array.from(byMonth.values())
    .sort((a, b) => a.period.localeCompare(b.period))
    .map((b) => ({
      period: b.period,
      count: b.count,
      avgRating: Math.round((b.sum / b.count) * 10) / 10,
    }));
};

export const createAdminReviewController = ({
  ReviewModel = Review,
  CenterModel = ServiceCenter,
  ModerationModel = ReviewModeration,
} = {}) => ({
  listReviews: async (req, res) => {
    try {
      const { rating = 'all', status = 'all', q = '' } = req.query || {};

      const [rawReviews, moderations, centers] = await Promise.all([
        ReviewModel.find({}).sort({ createdAt: -1 }).lean(),
        ModerationModel.find({}).lean(),
        CenterModel.find({}).select('name').lean(),
      ]);

      const modMap = new Map(moderations.map((m) => [String(m.reviewId), m]));
      const centerMap = new Map(centers.map((c) => [String(c._id), c.name]));

      const mergedAll = rawReviews.map((r) => {
        const mod = modMap.get(String(r._id));
        return {
          ...r,
          centerName: centerMap.get(String(r.centerId)) || 'AutoCare Center',
          moderationStatus: mod?.moderationStatus || 'published',
          flagReason: mod?.flagReason || '',
          moderationNote: mod?.moderationNote || '',
          officialResponse: mod?.officialResponse || null,
        };
      });

      const term = String(q).trim().toLowerCase();
      const ratingNum = rating !== 'all' ? Number(rating) : 0;

      const reviews = mergedAll.filter((r) => {
        if (ratingNum > 0 && Number(r.rating) !== ratingNum) return false;
        if (status !== 'all' && r.moderationStatus !== status) return false;
        if (!term) return true;
        return (
          String(r.comment || '').toLowerCase().includes(term) ||
          String(r.centerName || '').toLowerCase().includes(term) ||
          String(r.customerId || '').toLowerCase().includes(term)
        );
      });

      const avgRating =
        mergedAll.length > 0
          ? Math.round(
              (mergedAll.reduce((sum, r) => sum + Number(r.rating || 0), 0) / mergedAll.length) *
                10
            ) / 10
          : 0;

      return res.status(200).json({
        reviews,
        summary: {
          total: mergedAll.length,
          avgRating,
          flagged: mergedAll.filter((r) => r.moderationStatus === 'flagged').length,
          hidden: mergedAll.filter((r) => r.moderationStatus === 'hidden').length,
          responded: mergedAll.filter((r) => Boolean(r.officialResponse?.text)).length,
        },
        centerAnalysis: buildCenterAnalysis(mergedAll),
        ratingTrend: buildRatingTrend(mergedAll),
      });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load reviews.',
        error: error.message,
      });
    }
  },

  moderateReview: async (req, res) => {
    try {
      const moderationStatus = String(req.body?.moderationStatus || '').trim().toLowerCase();
      const moderationNote = String(req.body?.moderationNote || '').trim();

      if (!MODERATION_STATUSES.includes(moderationStatus)) {
        return res.status(400).json({
          message: "moderationStatus must be 'published', 'flagged', or 'hidden'.",
        });
      }

      const review = await ReviewModel.findOne({ _id: req.params.id }).lean();
      if (!review) {
        return res.status(404).json({ message: 'Review not found.' });
      }

      const moderation = await ModerationModel.findOneAndUpdate(
        { reviewId: review._id },
        {
          $set: {
            moderationStatus,
            moderationNote,
            moderatedBy: req.user?.id || 'admin',
            moderatedAt: new Date(),
          },
          $setOnInsert: { reviewId: review._id },
        },
        { new: true, upsert: true, runValidators: true }
      );

      return res.status(200).json({ moderation });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to moderate review.',
        error: error.message,
      });
    }
  },

  flagReview: async (req, res) => {
    try {
      const reason = String(req.body?.reason || '').trim();
      if (!reason) {
        return res.status(400).json({ message: 'Flag reason is required.' });
      }

      const review = await ReviewModel.findOne({ _id: req.params.id }).lean();
      if (!review) {
        return res.status(404).json({ message: 'Review not found.' });
      }

      const moderation = await ModerationModel.findOneAndUpdate(
        { reviewId: review._id },
        {
          $set: {
            moderationStatus: 'flagged',
            flagReason: reason,
            moderatedBy: req.user?.id || 'admin',
            moderatedAt: new Date(),
          },
          $setOnInsert: { reviewId: review._id },
        },
        { new: true, upsert: true, runValidators: true }
      );

      return res.status(200).json({ moderation });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to flag review.',
        error: error.message,
      });
    }
  },

  respondToReview: async (req, res) => {
    try {
      const text = String(req.body?.text || '').trim();
      if (!text) {
        return res.status(400).json({ message: 'Response text is required.' });
      }

      const review = await ReviewModel.findOne({ _id: req.params.id }).lean();
      if (!review) {
        return res.status(404).json({ message: 'Review not found.' });
      }

      const moderation = await ModerationModel.findOneAndUpdate(
        { reviewId: review._id },
        {
          $set: {
            officialResponse: {
              text,
              respondedBy: req.user?.id || 'admin',
              respondedAt: new Date(),
            },
          },
          $setOnInsert: { reviewId: review._id, moderationStatus: 'published' },
        },
        { new: true, upsert: true, runValidators: true }
      );

      return res.status(200).json({ moderation });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to save review response.',
        error: error.message,
      });
    }
  },
});

const defaultController = createAdminReviewController();
export const { listReviews, moderateReview, flagReview, respondToReview } = defaultController;
