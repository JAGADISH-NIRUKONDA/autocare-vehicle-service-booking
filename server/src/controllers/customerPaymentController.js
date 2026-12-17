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

  getSpendingAnalytics: async (req, res) => {
    try {
      const bookings = await BookingModel.find({ customerId: req.customerId }).lean();
      const monthlyMap = new Map();
      const serviceMap = new Map();
      let totalSpent = 0;
      let totalSaved = 0;
      let completedServices = 0;

      for (const b of bookings) {
        if (b.status === 'completed') completedServices += 1;
        if (b.status !== 'cancelled') {
          const amount = Number(b.priceEstimate || 0);
          totalSpent += amount;
          totalSaved += Number(b.discountAmount || 0);

          const month = String(b.scheduledDate || '').slice(0, 7) || 'Unknown';
          if (!monthlyMap.has(month)) monthlyMap.set(month, { month, total: 0, count: 0 });
          const m = monthlyMap.get(month);
          m.total += amount;
          m.count += 1;

          const svc = b.serviceName || 'General Service';
          if (!serviceMap.has(svc)) serviceMap.set(svc, { serviceName: svc, count: 0, total: 0 });
          const s = serviceMap.get(svc);
          s.count += 1;
          s.total += amount;
        }
      }

      const monthlySpend = Array.from(monthlyMap.values()).sort((a, b) =>
        a.month.localeCompare(b.month)
      );
      const serviceBreakdown = Array.from(serviceMap.values()).sort((a, b) => b.total - a.total);
      const roundedSpent = Math.round(totalSpent * 100) / 100;
      const points = Math.floor(roundedSpent);
      const tier = points >= 500 ? 'Platinum' : points >= 200 ? 'Gold' : 'Silver';

      return res.status(200).json({
        analytics: {
          totalSpent: roundedSpent,
          totalSaved: Math.round(totalSaved * 100) / 100,
          completedServices,
          monthlySpend,
          serviceBreakdown,
          loyalty: { points, tier },
        },
      });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load spending analytics.',
        error: error.message,
      });
    }
  },

  payBooking: async (req, res) => {
    try {
      const { bookingId } = req.params;
      const method = String(req.body?.method || 'card').trim().toLowerCase();
      if (!['card', 'upi', 'wallet'].includes(method)) {
        return res.status(400).json({ message: "Payment method must be 'card', 'upi', or 'wallet'." });
      }

      const booking = await BookingModel.findOne({ _id: bookingId, customerId: req.customerId });
      if (!booking) {
        return res.status(404).json({ message: 'Booking not found.' });
      }
      if (booking.status === 'cancelled') {
        return res.status(409).json({ message: 'Cancelled bookings cannot be paid.' });
      }
      if (booking.paymentState === 'paid') {
        return res.status(409).json({ message: 'Booking is already paid.' });
      }

      const ref = `TXN-${method.toUpperCase()}-${Date.now().toString().slice(-6)}`;
      booking.paymentState = 'paid';
      booking.paymentReference = ref;
      booking.statusHistory = [
        ...(booking.statusHistory || []),
        {
          status: booking.status,
          note: `Payment completed via ${method.toUpperCase()} (${ref}).`,
          updatedBy: 'customer',
          timestamp: new Date(),
        },
      ];
      await booking.save();

      return res.status(200).json({ booking, paymentReference: ref });
    } catch (error) {
      if (error?.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid booking ID.' });
      }
      return res.status(500).json({
        message: 'Failed to process payment.',
        error: error.message,
      });
    }
  },
});

const defaultController = createCustomerPaymentController();
export const { listPayments, getReceipt, getSpendingAnalytics, payBooking } = defaultController;
