import Booking from '../models/Booking.js';

const formatVehicleLabel = (vehicle) => {
  if (!vehicle || typeof vehicle !== 'object') return 'Registered Vehicle';
  return [vehicle.year, vehicle.make, vehicle.model].filter(Boolean).join(' ') || 'Registered Vehicle';
};

export const createCustomerPaymentController = (BookingModel = Booking) => ({
  listPayments: async (req, res) => {
    try {
      const query = BookingModel.find({ customerId: req.customerId });
      const populated =
        typeof query.populate === 'function'
          ? query
              .populate('vehicleId', 'make model year registrationNumber')
              .populate('centerId', 'name address')
          : query;

      const bookings = await populated.sort({ createdAt: -1 }).lean();

      const payments = bookings.map((booking) => ({
        _id: `pay-${booking._id}`,
        bookingId: String(booking._id),
        serviceName: booking.serviceName,
        centerName: booking.centerId?.name || 'AutoCare Service Center',
        vehicleLabel: formatVehicleLabel(booking.vehicleId),
        scheduledDate: booking.scheduledDate,
        amount: Number(booking.priceEstimate || 0),
        paymentState: booking.paymentState || 'unpaid',
        transactionReference: booking.paymentReference || '',
        bookingStatus: booking.status,
        updatedAt: booking.updatedAt || booking.createdAt,
      }));

      return res.status(200).json({ payments });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load payment records.',
        error: error.message,
      });
    }
  },

  getReceipt: async (req, res) => {
    try {
      const { bookingId } = req.params;
      const query = BookingModel.findOne({ _id: bookingId, customerId: req.customerId });
      const populated =
        typeof query?.populate === 'function'
          ? query
              .populate('vehicleId', 'make model year registrationNumber')
              .populate('centerId', 'name address contact')
          : query;

      const booking =
        populated && typeof populated.lean === 'function' ? await populated.lean() : await populated;

      if (!booking) {
        return res.status(404).json({ message: 'Payment record not found.' });
      }

      if (booking.paymentState !== 'paid' && booking.paymentState !== 'refunded') {
        return res.status(409).json({
          message: 'Receipt is available only after payment is completed.',
        });
      }

      return res.status(200).json({
        receipt: {
          receiptNumber: `RCP-${String(booking._id).slice(-6).toUpperCase()}`,
          bookingId: String(booking._id),
          transactionReference: booking.paymentReference || 'N/A',
          issuedAt: booking.updatedAt || booking.createdAt,
          centerName: booking.centerId?.name || 'AutoCare Service Center',
          vehicleLabel: formatVehicleLabel(booking.vehicleId),
          registrationNumber: booking.vehicleId?.registrationNumber || '',
          serviceName: booking.serviceName,
          scheduledDate: booking.scheduledDate,
          amount: Number(booking.priceEstimate || 0),
          paymentState: booking.paymentState,
        },
      });
    } catch (error) {
      if (error?.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid booking ID.' });
      }
      return res.status(500).json({
        message: 'Failed to load receipt.',
        error: error.message,
      });
    }
  },
});

const defaultController = createCustomerPaymentController();
export const { listPayments, getReceipt } = defaultController;
