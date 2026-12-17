import CustomerProfile from '../../../../../models/CustomerProfile.js';
import ServiceCenter from '../../../../../models/ServiceCenter.js';
import Booking from '../../../../../models/Booking.js';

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

  if (!startDate && !endDate) {
    return { filter: null, range: null };
  }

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

  return {
    filter: { $gte: start, $lte: endOfDay },
    range: { startDate, endDate },
  };
}

/**
 * GET /api/admin/overview
 * Returns platform-wide lifetime totals and period-filtered booking/revenue metrics.
 */
export const getPlatformOverview = async (req, res) => {
  try {
    const { filter, range, error } = validateDateRange(req.query);
    if (error) {
      return res.status(400).json({ message: error });
    }

    const bookingMatch = filter ? { createdAt: filter } : {};
    const revenueMatch = {
      ...bookingMatch,
      status: 'completed',
    };

    const [
      totalUsers,
      totalServiceCenters,
      pendingServiceCenterApprovals,
      totalBookings,
      revenueAgg,
      revenueSeriesAgg,
    ] = await Promise.all([
      CustomerProfile.countDocuments(),
      ServiceCenter.countDocuments(),
      ServiceCenter.countDocuments({ approvalStatus: 'pending' }),
      Booking.countDocuments(bookingMatch),
      Booking.aggregate([
        { $match: revenueMatch },
        {
          $group: {
            _id: null,
            totalRevenue: {
              $sum: {
                $max: [
                  0,
                  {
                    $subtract: [
                      { $ifNull: ['$priceEstimate', 0] },
                      { $ifNull: ['$discountAmount', 0] },
                    ],
                  },
                ],
              },
            },
          },
        },
      ]),
      Booking.aggregate([
        { $match: revenueMatch },
        {
          $group: {
            _id: {
              $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
            },
            revenue: {
              $sum: {
                $max: [
                  0,
                  {
                    $subtract: [
                      { $ifNull: ['$priceEstimate', 0] },
                      { $ifNull: ['$discountAmount', 0] },
                    ],
                  },
                ],
              },
            },
          },
        },
        { $sort: { _id: 1 } },
        { $project: { _id: 0, date: '$_id', revenue: 1 } },
      ]),
    ]);

    const totalRevenue = revenueAgg[0]?.totalRevenue ?? 0;

    return res.status(200).json({
      totals: {
        totalUsers,
        totalServiceCenters,
        pendingServiceCenterApprovals,
        totalBookings,
        totalRevenue,
      },
      revenueSeries: revenueSeriesAgg,
      scope: {
        lifetime: ['totalUsers', 'totalServiceCenters', 'pendingServiceCenterApprovals'],
        period: ['totalBookings', 'totalRevenue', 'revenueSeries'],
      },
      dateRange: range,
    });
  } catch (err) {
    console.error('Error fetching platform overview:', err.message);
    return res.status(500).json({
      message: 'Failed to load platform overview',
    });
  }
};
