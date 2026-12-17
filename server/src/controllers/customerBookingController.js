import Booking, { ACTIVE_SLOT_STATUSES } from '../models/Booking.js';

export const CANCELLABLE_STATUSES = ['pending', 'confirmed'];
export const RESCHEDULABLE_STATUSES = ['pending', 'confirmed'];

const getTodayIso = () => new Date().toISOString().slice(0, 10);

export const createCustomerBookingController = (BookingModel = Booking) => ({
  listOwnBookings: async (req, res) => {
    try {
      const { status } = req.query || {};
      const filter = { customerId: req.customerId };

      if (status && status !== 'all') {
        if (status === 'upcoming') {
          filter.status = { $in: ['pending', 'confirmed', 'in_progress'] };
        } else {
          filter.status = String(status).trim();
        }
      }

      const query = BookingModel.find(filter);
      const populated =
        typeof query.populate === 'function'
          ? query
              .populate('vehicleId', 'make model year registrationNumber')
              .populate('centerId', 'name address contact')
          : query;

      const bookings = await populated.sort({ createdAt: -1 }).lean();
      return res.status(200).json({ bookings });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load bookings.',
        error: error.message,
      });
    }
  },

  getBookingById: async (req, res) => {
    try {
      const { id } = req.params;
      const query = BookingModel.findOne({ _id: id, customerId: req.customerId });
      const populated =
        typeof query?.populate === 'function'
          ? query
              .populate('vehicleId', 'make model year registrationNumber')
              .populate('centerId', 'name address contact')
          : query;

      const booking = populated && typeof populated.lean === 'function' ? await populated.lean() : await populated;
      if (!booking) {
        return res.status(404).json({ message: 'Booking not found.' });
      }
      return res.status(200).json({ booking });
    } catch (error) {
      if (error?.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid booking ID.' });
      }
      return res.status(500).json({
        message: 'Failed to load booking details.',
        error: error.message,
      });
    }
  },

  cancelBooking: async (req, res) => {
    try {
      const { id } = req.params;
      const reason = String(req.body?.reason || '').trim();

      const booking = await BookingModel.findOne({
        _id: id,
        customerId: req.customerId,
      });

      if (!booking) {
        return res.status(404).json({ message: 'Booking not found.' });
      }

      if (!CANCELLABLE_STATUSES.includes(booking.status)) {
        return res.status(409).json({
          message: `Cannot cancel a booking in '${booking.status}' status. Only pending or confirmed bookings can be cancelled.`,
        });
      }

      booking.status = 'cancelled';
      booking.statusHistory = [
        ...(booking.statusHistory || []),
        {
          status: 'cancelled',
          note: reason || 'Cancelled by customer.',
          updatedBy: 'customer',
          timestamp: new Date(),
        },
      ];

      await booking.save();
      return res.status(200).json({ booking });
    } catch (error) {
      if (error?.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid booking ID.' });
      }
      return res.status(500).json({
        message: 'Failed to cancel booking.',
        error: error.message,
      });
    }
  },

  rescheduleBooking: async (req, res) => {
    try {
      const { id } = req.params;
      const scheduledDate = String(req.body?.scheduledDate || '').trim();
      const timeSlot = String(req.body?.timeSlot || '').trim();

      if (!scheduledDate || !timeSlot) {
        return res.status(400).json({ message: 'scheduledDate and timeSlot are required.' });
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(scheduledDate) || scheduledDate < getTodayIso()) {
        return res.status(400).json({ message: 'scheduledDate must be today or a future date.' });
      }

      const booking = await BookingModel.findOne({
        _id: id,
        customerId: req.customerId,
      });

      if (!booking) {
        return res.status(404).json({ message: 'Booking not found.' });
      }

      if (!RESCHEDULABLE_STATUSES.includes(booking.status)) {
        return res.status(409).json({
          message: `Cannot reschedule a booking in '${booking.status}' status.`,
        });
      }

      const conflict = await BookingModel.findOne({
        _id: { $ne: booking._id },
        centerId: booking.centerId,
        scheduledDate,
        timeSlot,
        status: { $in: ACTIVE_SLOT_STATUSES },
      }).lean();

      if (conflict) {
        return res.status(409).json({
          message: 'Selected time slot is already booked. Please choose another slot.',
        });
      }

      booking.scheduledDate = scheduledDate;
      booking.timeSlot = timeSlot;
      booking.rescheduleCount = (booking.rescheduleCount || 0) + 1;
      booking.statusHistory = [
        ...(booking.statusHistory || []),
        {
          status: booking.status,
          note: `Rescheduled to ${scheduledDate} at ${timeSlot}.`,
          updatedBy: 'customer',
          timestamp: new Date(),
        },
      ];

      await booking.save();
      return res.status(200).json({ booking });
    } catch (error) {
      if (error?.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid booking ID.' });
      }
      return res.status(500).json({
        message: 'Failed to reschedule booking.',
        error: error.message,
      });
    }
  },
});

const defaultController = createCustomerBookingController();
export const { listOwnBookings, getBookingById, cancelBooking, rescheduleBooking } = defaultController;
