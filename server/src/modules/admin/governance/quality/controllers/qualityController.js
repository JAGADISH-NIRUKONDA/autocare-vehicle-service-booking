import Booking, { BOOKING_STATUSES } from '../../../../../models/Booking.js';
import Review from '../../../../../models/Review.js';
import ServiceCenter from '../../../../../models/ServiceCenter.js';
import Complaint from '../../../customer-experience/models/Complaint.js';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function parseDateParam(value) {
  if (!DATE_REGEX.test(value)) return null;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  if (parsed.toISOString().slice(0, 10) !== value) return null;
  return parsed;
}

function validateDateRange(query) {
  const { startDate, endDate } = query;
  if (!startDate && !endDate) return { filter: null, range: null };
  if (!startDate || !endDate) {
    return { error: 'Both startDate and endDate are required when filtering by date' };
  }

  const start = parseDateParam(startDate);
  const end = parseDateParam(endDate);
  if (!start || !end) {
    return { error: 'Invalid date format. Expected YYYY-MM-DD' };
  }

  const todayEnd = new Date();
  todayEnd.setUTCHours(23, 59, 59, 999);
  if (start > todayEnd || end > todayEnd) {
    return { error: 'Future dates are not allowed' };
  }
  if (end < start) {
    return { error: 'endDate cannot be earlier than startDate' };
  }

  const endOfDay = new Date(end);
  endOfDay.setUTCHours(23, 59, 59, 999);
  return { filter: { $gte: start, $lte: endOfDay }, range: { startDate, endDate } };
}

/**
 * GET /api/admin/quality/satisfaction
 * Returns real customer satisfaction analytics from Review records.
 */
export const getCustomerSatisfaction = async (req, res) => {
  try {
    const { filter, range, error } = validateDateRange(req.query);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const matchStage = {
      rating: { $gte: 1, $lte: 5 },
      ...(filter ? { createdAt: filter } : {}),
    };

    const [summaryAgg, distributionAgg, trendsAgg, recentFeedback] =
      await Promise.all([
        Review.aggregate([
          { $match: matchStage },
          {
            $group: {
              _id: null,
              averageRating: { $avg: '$rating' },
              totalFeedback: { $sum: 1 },
            },
          },
        ]),
        Review.aggregate([
          { $match: matchStage },
          { $group: { _id: '$rating', count: { $sum: 1 } } },
        ]),
        Review.aggregate([
          { $match: matchStage },
          {
            $group: {
              _id: {
                $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
              },
              averageRating: { $avg: '$rating' },
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
          {
            $project: {
              _id: 0,
              date: '$_id',
              averageRating: { $round: ['$averageRating', 2] },
              count: 1,
            },
          },
        ]),
        Review.find(matchStage)
          .select('rating comment customerId createdAt')
          .sort({ createdAt: -1 })
          .limit(10)
          .lean(),
      ]);

    const distMap = new Map(distributionAgg.map((d) => [d._id, d.count]));
    const distribution = [5, 4, 3, 2, 1].map((star) => ({
      rating: star,
      count: distMap.get(star) || 0,
    }));

    const totalFeedback = summaryAgg[0]?.totalFeedback ?? 0;
    const rawAvg = summaryAgg[0]?.averageRating ?? 0;
    const averageRating = Math.round(rawAvg * 100) / 100;

    return res.status(200).json({
      success: true,
      data: {
        averageRating,
        totalFeedback,
        distribution,
        trends: trendsAgg,
        recentFeedback,
        dateRange: range,
      },
    });
  } catch (err) {
    console.error('Error fetching customer satisfaction:', err.message);
    return res.status(500).json({
      message: 'Failed to load customer satisfaction analytics',
    });
  }
};

const ALLOWED_SORTS = new Set(['score', 'rating', 'completedBookings']);

/**
 * GET /api/admin/quality/service-centers/performance
 * Returns ranked service center performance metrics.
 * Formula: score = (averageRating / 5) * 60 + (1 - cancellationRate / 100) * 40
 */
export const getServiceCenterPerformance = async (req, res) => {
  try {
    const { filter, range, error } = validateDateRange(req.query);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const {
      page: rawPage = '1',
      limit: rawLimit = '20',
      sortBy = 'score',
    } = req.query;

    const page = Number.parseInt(rawPage, 10);
    const limit = Number.parseInt(rawLimit, 10);

    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({ message: 'Invalid page parameter' });
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      return res.status(400).json({ message: 'limit must be between 1 and 50' });
    }
    if (!ALLOWED_SORTS.has(sortBy)) {
      return res.status(400).json({ message: 'Invalid sortBy parameter' });
    }

    const bookingMatch = filter ? { createdAt: filter } : {};
    const reviewMatch = {
      rating: { $gte: 1, $lte: 5 },
      ...(filter ? { createdAt: filter } : {}),
    };

    const [centers, bookingStats, reviewStats] = await Promise.all([
      ServiceCenter.find({ approvalStatus: 'approved' })
        .select('businessName address.city address.state')
        .lean(),
      Booking.aggregate([
        { $match: bookingMatch },
        {
          $group: {
            _id: '$centerId',
            totalBookings: { $sum: 1 },
            completedBookings: {
              $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
            },
            cancelledBookings: {
              $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] },
            },
          },
        },
      ]),
      Review.aggregate([
        { $match: reviewMatch },
        {
          $group: {
            _id: '$centerId',
            averageRating: { $avg: '$rating' },
            reviewCount: { $sum: 1 },
          },
        },
      ]),
    ]);

    const bookingMap = new Map(bookingStats.map((b) => [String(b._id), b]));
    const reviewMap = new Map(reviewStats.map((r) => [String(r._id), r]));

    const ranked = centers.map((c) => {
      const id = String(c._id);
      const b = bookingMap.get(id) || {
        totalBookings: 0,
        completedBookings: 0,
        cancelledBookings: 0,
      };
      const r = reviewMap.get(id) || { averageRating: 0, reviewCount: 0 };

      const cancellationRate =
        b.totalBookings > 0
          ? Math.round((b.cancelledBookings / b.totalBookings) * 1000) / 10
          : 0;
      const averageRating = Math.round((r.averageRating || 0) * 100) / 100;
      const performanceScore =
        b.totalBookings > 0
          ? Math.round(
              ((averageRating / 5) * 60 + (1 - cancellationRate / 100) * 40) * 10
            ) / 10
          : 0;

      return {
        centerId: id,
        name: c.businessName,
        location: [c.address?.city, c.address?.state].filter(Boolean).join(', '),
        completedBookings: b.completedBookings,
        totalBookings: b.totalBookings,
        cancellationRate,
        averageRating,
        reviewCount: r.reviewCount,
        performanceScore,
      };
    });

    ranked.sort((a, b) => {
      if (sortBy === 'rating') return b.averageRating - a.averageRating;
      if (sortBy === 'completedBookings') {
        return b.completedBookings - a.completedBookings;
      }
      return b.performanceScore - a.performanceScore;
    });

    const total = ranked.length;
    const skip = (page - 1) * limit;
    const paged = ranked.slice(skip, skip + limit).map((item, idx) => ({
      rank: skip + idx + 1,
      ...item,
    }));

    return res.status(200).json({
      success: true,
      data: paged,
      pagination: {
        page,
        limit,
        total,
        totalPages: total === 0 ? 0 : Math.ceil(total / limit),
      },
      formula: 'score = (averageRating / 5) * 60 + (1 - cancellationRate / 100) * 40',
      dateRange: range,
    });
  } catch (err) {
    console.error('Error fetching service center performance:', err.message);
    return res.status(500).json({
      message: 'Failed to load service center performance',
    });
  }
};

const ALLOWED_MECHANIC_SORTS = new Set(['score', 'completedJobs', 'completionRate']);

/**
 * GET /api/admin/quality/mechanics/performance
 * Returns mechanic performance rankings when mechanic-level assignment data exists.
 * Formula: completionRate = (completedJobs / totalAssignedJobs) * 100
 */
export const getMechanicPerformance = async (req, res) => {
  try {
    const { range, error } = validateDateRange(req.query);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const {
      page: rawPage = '1',
      limit: rawLimit = '20',
      sortBy = 'score',
    } = req.query;

    const page = Number.parseInt(rawPage, 10);
    const limit = Number.parseInt(rawLimit, 10);

    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({ message: 'Invalid page parameter' });
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 50) {
      return res.status(400).json({ message: 'limit must be between 1 and 50' });
    }
    if (!ALLOWED_MECHANIC_SORTS.has(sortBy)) {
      return res.status(400).json({ message: 'Invalid sortBy parameter' });
    }

    return res.status(200).json({
      success: true,
      data: [],
      pagination: {
        page,
        limit,
        total: 0,
        totalPages: 0,
      },
      formula: 'completionRate = (completedJobs / totalAssignedJobs) * 100',
      limitation:
        'Mechanic-level assignment and review fields are not yet present on Booking or Review models.',
      dateRange: range,
    });
  } catch (err) {
    console.error('Error fetching mechanic performance:', err.message);
    return res.status(500).json({
      message: 'Failed to load mechanic performance',
    });
  }
};

/**
 * GET /api/admin/quality/bookings
 * Returns booking completion, cancellation, delay, and complaint analytics.
 */
export const getBookingQualityAnalytics = async (req, res) => {
  try {
    const { filter, range, error } = validateDateRange(req.query);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const { status } = req.query;
    if (status && !BOOKING_STATUSES.includes(status)) {
      return res.status(400).json({ message: 'Invalid booking status filter' });
    }

    const bookingMatch = {
      ...(filter ? { createdAt: filter } : {}),
      ...(status ? { status } : {}),
    };
    const complaintMatch = filter ? { createdAt: filter } : {};

    const [bookingAgg, trendsAgg, complaintStatusAgg, complaintCategoryAgg] =
      await Promise.all([
        Booking.aggregate([
          { $match: bookingMatch },
          {
            $group: {
              _id: null,
              totalBookings: { $sum: 1 },
              completedBookings: {
                $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
              },
              cancelledBookings: {
                $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] },
              },
              pendingBookings: {
                $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] },
              },
            },
          },
        ]),
        Booking.aggregate([
          { $match: bookingMatch },
          {
            $group: {
              _id: {
                $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
              },
              completed: {
                $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
              },
              cancelled: {
                $sum: { $cond: [{ $eq: ['$status', 'cancelled'] }, 1, 0] },
              },
              pending: {
                $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] },
              },
            },
          },
          { $sort: { _id: 1 } },
          {
            $project: {
              _id: 0,
              date: '$_id',
              completed: 1,
              cancelled: 1,
              pending: 1,
            },
          },
        ]),
        Complaint.aggregate([
          { $match: complaintMatch },
          { $group: { _id: '$status', count: { $sum: 1 } } },
        ]),
        Complaint.aggregate([
          { $match: complaintMatch },
          { $group: { _id: '$category', count: { $sum: 1 } } },
        ]),
      ]);

    const summary = bookingAgg[0] || {
      totalBookings: 0,
      completedBookings: 0,
      cancelledBookings: 0,
      pendingBookings: 0,
    };

    const completionRate =
      summary.totalBookings > 0
        ? Math.round((summary.completedBookings / summary.totalBookings) * 1000) / 10
        : 0;
    const cancellationRate =
      summary.totalBookings > 0
        ? Math.round((summary.cancelledBookings / summary.totalBookings) * 1000) / 10
        : 0;

    const complaintByStatus = Object.fromEntries(
      complaintStatusAgg.map((c) => [c._id || 'unknown', c.count])
    );
    const totalComplaints = complaintStatusAgg.reduce((sum, c) => sum + c.count, 0);

    return res.status(200).json({
      success: true,
      data: {
        kpis: {
          totalBookings: summary.totalBookings,
          completedBookings: summary.completedBookings,
          completionRate,
          cancelledBookings: summary.cancelledBookings,
          cancellationRate,
          pendingBookings: summary.pendingBookings,
          delayedBookings: 0,
          delayRate: 0,
          totalComplaints,
        },
        trends: trendsAgg,
        complaints: {
          total: totalComplaints,
          byStatus: complaintByStatus,
          byCategory: complaintCategoryAgg.map((c) => ({
            category: c._id || 'other',
            count: c.count,
          })),
        },
        delayLimitation:
          'Booking model does not store an actual completion timestamp distinct from updatedAt; delay duration cannot be reliably computed.',
        dateRange: range,
        statusFilter: status || null,
      },
    });
  } catch (err) {
    console.error('Error fetching booking quality analytics:', err.message);
    return res.status(500).json({
      message: 'Failed to load booking quality analytics',
    });
  }
};
