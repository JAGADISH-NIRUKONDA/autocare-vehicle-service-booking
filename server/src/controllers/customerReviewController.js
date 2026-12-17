import Review from '../models/Review.js';
import Booking from '../models/Booking.js';

export const createCustomerReviewController = ({
  ReviewModel = Review,
  BookingModel = Booking,
} = {}) => ({
  createReview: async (req, res) => {
    try {
      const { bookingId, rating, comment = '' } = req.body || {};
      const numericRating = Number(rating);

      if (!bookingId) {
        return res.status(400).json({ message: 'bookingId is required.' });
      }
      if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
        return res.status(400).json({ message: 'rating must be an integer between 1 and 5.' });
      }

      const booking = await BookingModel.findOne({
        _id: bookingId,
        customerId: req.customerId,
      }).lean();

      if (!booking) {
        return res.status(404).json({ message: 'Booking not found.' });
      }

      if (booking.status !== 'completed') {
        return res.status(409).json({
          message: 'Only completed services can be reviewed.',
        });
      }

      const existing = await ReviewModel.findOne({ bookingId: booking._id }).lean();
      if (existing) {
        return res.status(409).json({
          message: 'A review has already been submitted for this booking.',
        });
      }

      const review = await ReviewModel.create({
        bookingId: booking._id,
        customerId: req.customerId,
        centerId: booking.centerId,
        rating: numericRating,
        comment: String(comment || '').trim().slice(0, 600),
      });

      return res.status(201).json({ review });
    } catch (error) {
      if (error?.code === 11000) {
        return res.status(409).json({
          message: 'A review has already been submitted for this booking.',
        });
      }
      if (error?.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid booking ID.' });
      }
      return res.status(500).json({
        message: 'Failed to submit review.',
        error: error.message,
      });
    }
  },

  listOwnReviews: async (req, res) => {
    try {
      const reviews = await ReviewModel.find({ customerId: req.customerId })
        .sort({ createdAt: -1 })
        .lean();
      return res.status(200).json({ reviews });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load reviews.',
        error: error.message,
      });
    }
  },

  listNotifications: async (req, res) => {
    try {
      const query = BookingModel.find({ customerId: req.customerId });
      const bookings = await query.sort({ updatedAt: -1 }).lean();

      const notifications = [];
      for (const booking of bookings) {
        const events = Array.isArray(booking.statusHistory) ? booking.statusHistory : [];
        if (events.length === 0) {
          notifications.push({
            id: `notif-${booking._id}`,
            bookingId: String(booking._id),
            title: `${booking.serviceName} (${booking.status})`,
            message: `Scheduled for ${booking.scheduledDate} at ${booking.timeSlot}`,
            status: booking.status,
            timestamp: booking.updatedAt || booking.createdAt,
          });
          continue;
        }
        events.forEach((ev, idx) => {
          notifications.push({
            id: `notif-${booking._id}-${ev._id || idx}`,
            bookingId: String(booking._id),
            title: `${booking.serviceName} — ${String(ev.status || '').replace('_', ' ')}`,
            message: ev.note || `Status updated to ${ev.status}`,
            status: ev.status,
            timestamp: ev.timestamp || booking.updatedAt || booking.createdAt,
          });
        });
      }

      notifications.sort(
        (a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime()
      );

      return res.status(200).json({ notifications: notifications.slice(0, 20) });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load notifications.',
        error: error.message,
      });
    }
  },
});

const defaultController = createCustomerReviewController();
export const { createReview, listOwnReviews, listNotifications } = defaultController;
