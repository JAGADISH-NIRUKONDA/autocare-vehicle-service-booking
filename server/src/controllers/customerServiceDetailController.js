import mongoose from 'mongoose';
import ServiceCenter from '../models/ServiceCenter.js';
import ServicePackage from '../models/ServicePackage.js';
import Review from '../models/Review.js';
import ReviewModeration from '../modules/admin/customer-experience/models/ReviewModeration.js';

const sanitizeCenter = (center, ratingOverride) => {
  if (!center) return null;
  const { verificationDocuments, ...safe } = center;
  return {
    ...safe,
    rating:
      typeof ratingOverride?.rating === 'number'
        ? ratingOverride.rating
        : typeof safe.rating === 'number'
          ? safe.rating
          : 4.5,
    reviewCount:
      typeof ratingOverride?.reviewCount === 'number'
        ? ratingOverride.reviewCount
        : typeof safe.reviewCount === 'number'
          ? safe.reviewCount
          : 0,
    isAvailable: safe.isAvailable !== false,
  };
};

export const createServiceDetailController = ({
  CenterModel = ServiceCenter,
  PackageModel = ServicePackage,
  ReviewModel = Review,
  ModerationModel = ReviewModeration,
} = {}) => {
  const loadCenterReviews = async (centerId) => {
    if (typeof ReviewModel?.find !== 'function') return [];
    const raw = await ReviewModel.find({ centerId }).sort({ createdAt: -1 }).lean();
    if (!raw || raw.length === 0) return [];
    const mods =
      typeof ModerationModel?.find === 'function'
        ? await ModerationModel.find({ reviewId: { $in: raw.map((r) => r._id) } }).lean()
        : [];
    const modMap = new Map(mods.map((m) => [String(m.reviewId), m]));
    return raw
      .filter((r) => modMap.get(String(r._id))?.moderationStatus !== 'hidden')
      .map((r) => ({
        _id: String(r._id),
        rating: r.rating,
        comment: r.comment || '',
        createdAt: r.createdAt,
        officialResponse: modMap.get(String(r._id))?.officialResponse?.text || '',
      }));
  };

  const buildRatingStats = (reviews) => {
    if (!reviews || reviews.length === 0) return null;
    const sum = reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
    return {
      rating: Math.round((sum / reviews.length) * 10) / 10,
      reviewCount: reviews.length,
    };
  };

  return {
  getServiceDetail: async (req, res) => {
    try {
      const { id } = req.params;
      if (!id || (!mongoose.Types.ObjectId.isValid(id) && !/^[a-zA-Z0-9_-]+$/.test(id))) {
        return res.status(400).json({ message: 'Invalid service or center ID.' });
      }

      // First try resolving :id as an approved service center
      const center = await CenterModel.findOne({ _id: id, approvalStatus: 'approved' })
        .select('-verificationDocuments')
        .lean();

      if (center) {
        const [packages, reviews] = await Promise.all([
          PackageModel.find({ centerId: center._id, isActive: { $ne: false } })
            .sort({ priceEstimate: 1 })
            .lean(),
          loadCenterReviews(center._id),
        ]);

        return res.status(200).json({
          center: sanitizeCenter(center, buildRatingStats(reviews)),
          packages,
          reviews,
          selectedPackage: packages[0] || null,
        });
      }

      // Fallback: resolve :id as a specific service package and verify its center is approved
      const pkg = await PackageModel.findOne({ _id: id, isActive: { $ne: false } }).lean();
      if (!pkg) {
        return res.status(404).json({ message: 'Service details not found.' });
      }

      const pkgCenter = await CenterModel.findOne({
        _id: pkg.centerId,
        approvalStatus: 'approved',
      })
        .select('-verificationDocuments')
        .lean();

      if (!pkgCenter) {
        return res.status(404).json({ message: 'Service center is not available.' });
      }

      const [packages, reviews] = await Promise.all([
        PackageModel.find({
          centerId: pkgCenter._id,
          isActive: { $ne: false },
        })
          .sort({ priceEstimate: 1 })
          .lean(),
        loadCenterReviews(pkgCenter._id),
      ]);

      return res.status(200).json({
        center: sanitizeCenter(pkgCenter, buildRatingStats(reviews)),
        packages,
        reviews,
        selectedPackage: pkg,
      });
    } catch (error) {
      if (error?.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid service or center ID.' });
      }
      return res.status(500).json({
        message: 'Failed to load service details.',
        error: error.message,
      });
    }
  },
  };
};

const defaultController = createServiceDetailController();
export const { getServiceDetail } = defaultController;
