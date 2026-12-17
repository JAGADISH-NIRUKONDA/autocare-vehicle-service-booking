import CustomerProfile from '../../../../models/CustomerProfile.js';
import Vehicle from '../../../../models/Vehicle.js';
import Booking from '../../../../models/Booking.js';
import CustomerAccountStatus from '../models/CustomerAccountStatus.js';

const buildSpendingSummary = (bookings) => {
  let totalSpent = 0;
  let paidCount = 0;
  let completedCount = 0;
  let cancelledCount = 0;

  for (const b of bookings) {
    if (b.status === 'completed') completedCount += 1;
    if (b.status === 'cancelled') cancelledCount += 1;
    if (b.status !== 'cancelled' && (b.paymentState === 'paid' || b.status === 'completed')) {
      totalSpent += Number(b.priceEstimate || 0);
    }
    if (b.paymentState === 'paid') paidCount += 1;
  }

  return {
    totalBookings: bookings.length,
    completedCount,
    cancelledCount,
    paidCount,
    totalSpent,
    averageSpend: bookings.length > 0 ? Math.round((totalSpent / bookings.length) * 100) / 100 : 0,
  };
};

const buildTimeline = ({ profile, vehicles, bookings, accountStatus }) => {
  const events = [];

  if (profile?.createdAt) {
    events.push({
      id: `profile-${profile.userId}`,
      type: 'profile',
      title: 'Customer profile created',
      detail: profile.email || profile.fullName || 'Account initialized',
      timestamp: profile.createdAt,
    });
  }

  for (const v of vehicles) {
    events.push({
      id: `vehicle-${v._id}`,
      type: 'vehicle',
      title: `Added vehicle ${v.year} ${v.make} ${v.model}`,
      detail: `Registration: ${v.registrationNumber}`,
      timestamp: v.createdAt,
    });
  }

  for (const b of bookings) {
    const history = Array.isArray(b.statusHistory) ? b.statusHistory : [];
    if (history.length === 0) {
      events.push({
        id: `booking-${b._id}`,
        type: 'booking',
        title: `Booking ${b.status}: ${b.serviceName}`,
        detail: `${b.scheduledDate} at ${b.timeSlot}`,
        timestamp: b.createdAt,
      });
    } else {
      history.forEach((ev, idx) => {
        events.push({
          id: `booking-${b._id}-${ev._id || idx}`,
          type: 'booking',
          title: `${b.serviceName} — ${String(ev.status || '').replace('_', ' ')}`,
          detail: ev.note || `${b.scheduledDate} at ${b.timeSlot}`,
          timestamp: ev.timestamp || b.updatedAt || b.createdAt,
        });
      });
    }
  }

  for (const item of accountStatus?.history || []) {
    events.push({
      id: `status-${item._id || item.timestamp}`,
      type: 'account',
      title: `Account marked ${item.status}`,
      detail: item.reason || `Updated by ${item.updatedBy || 'admin'}`,
      timestamp: item.timestamp,
    });
  }

  return events.sort(
    (a, b) => new Date(b.timestamp || 0).getTime() - new Date(a.timestamp || 0).getTime()
  );
};

export const createAdminCustomerController = ({
  ProfileModel = CustomerProfile,
  VehicleModel = Vehicle,
  BookingModel = Booking,
  AccountStatusModel = CustomerAccountStatus,
} = {}) => ({
  listCustomers: async (req, res) => {
    try {
      const q = String(req.query?.q || '').trim().toLowerCase();
      const statusFilter = String(req.query?.status || 'all').trim().toLowerCase();

      const [profiles, vehicles, bookings, statuses] = await Promise.all([
        ProfileModel.find({}).lean(),
        VehicleModel.find({}).lean(),
        BookingModel.find({}).lean(),
        AccountStatusModel.find({}).lean(),
      ]);

      const statusMap = new Map(statuses.map((s) => [String(s.userId), s]));
      const vehicleMap = new Map();
      for (const v of vehicles) {
        const key = String(v.ownerId);
        vehicleMap.set(key, (vehicleMap.get(key) || 0) + 1);
      }

      const bookingMap = new Map();
      for (const b of bookings) {
        const key = String(b.customerId);
        if (!bookingMap.has(key)) bookingMap.set(key, []);
        bookingMap.get(key).push(b);
      }

      const customerIds = new Set([
        ...profiles.map((p) => String(p.userId)),
        ...vehicles.map((v) => String(v.ownerId)),
        ...bookings.map((b) => String(b.customerId)),
      ]);

      const profileMap = new Map(profiles.map((p) => [String(p.userId), p]));

      const customers = Array.from(customerIds)
        .map((userId) => {
          const prof = profileMap.get(userId);
          const acct = statusMap.get(userId);
          const userBookings = bookingMap.get(userId) || [];
          const summary = buildSpendingSummary(userBookings);
          const accountStatus = acct?.status || 'active';

          return {
            userId,
            fullName: prof?.fullName || `Customer ${userId.slice(-6)}`,
            email: prof?.email || '',
            phone: prof?.phone || '',
            accountStatus,
            vehicleCount: vehicleMap.get(userId) || 0,
            bookingCount: summary.totalBookings,
            totalSpent: summary.totalSpent,
            lastActivityAt: prof?.updatedAt || userBookings[0]?.updatedAt || null,
          };
        })
        .filter((c) => {
          if (statusFilter !== 'all' && c.accountStatus !== statusFilter) return false;
          if (!q) return true;
          return (
            c.fullName.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q) ||
            c.phone.toLowerCase().includes(q) ||
            c.userId.toLowerCase().includes(q)
          );
        })
        .sort((a, b) => b.totalSpent - a.totalSpent);

      const summary = {
        total: customers.length,
        active: customers.filter((c) => c.accountStatus === 'active').length,
        inactive: customers.filter((c) => c.accountStatus === 'inactive').length,
        totalSpent: customers.reduce((sum, c) => sum + c.totalSpent, 0),
      };

      return res.status(200).json({ customers, summary });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load customer directory.',
        error: error.message,
      });
    }
  },

  getCustomerDetails: async (req, res) => {
    try {
      const { id } = req.params;
      const [profile, vehicles, bookings, accountStatus] = await Promise.all([
        ProfileModel.findOne({ userId: id }).lean(),
        VehicleModel.find({ ownerId: id }).sort({ createdAt: -1 }).lean(),
        BookingModel.find({ customerId: id }).sort({ createdAt: -1 }).lean(),
        AccountStatusModel.findOne({ userId: id }).lean(),
      ]);

      if (!profile && vehicles.length === 0 && bookings.length === 0 && !accountStatus) {
        return res.status(404).json({ message: 'Customer not found.' });
      }

      const resolvedProfile = profile || {
        userId: id,
        fullName: `Customer ${id.slice(-6)}`,
        email: '',
        phone: '',
        contactPreferences: { emailNotifications: true, smsNotifications: false, bookingReminders: true },
        addresses: [],
      };

      return res.status(200).json({
        profile: resolvedProfile,
        accountStatus: accountStatus || { userId: id, status: 'active', reason: '', history: [] },
        vehicles,
        bookings,
        spendingSummary: buildSpendingSummary(bookings),
        timeline: buildTimeline({ profile, vehicles, bookings, accountStatus }),
      });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load customer details.',
        error: error.message,
      });
    }
  },

  updateCustomerStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const status = String(req.body?.status || '').trim().toLowerCase();
      const reason = String(req.body?.reason || '').trim();

      if (status !== 'active' && status !== 'inactive') {
        return res.status(400).json({ message: "status must be 'active' or 'inactive'." });
      }

      const updatedBy = req.user?.id || 'admin';
      const accountStatus = await AccountStatusModel.findOneAndUpdate(
        { userId: id },
        {
          $set: { status, reason, updatedBy },
          $setOnInsert: { userId: id },
          $push: {
            history: {
              status,
              reason: reason || `Account ${status === 'active' ? 'activated' : 'deactivated'} by admin.`,
              updatedBy,
              timestamp: new Date(),
            },
          },
        },
        { new: true, upsert: true, runValidators: true }
      );

      return res.status(200).json({ accountStatus });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to update customer account status.',
        error: error.message,
      });
    }
  },
});

const defaultController = createAdminCustomerController();
export const { listCustomers, getCustomerDetails, updateCustomerStatus } = defaultController;
