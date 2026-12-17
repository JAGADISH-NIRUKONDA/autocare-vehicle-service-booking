import ServiceCenter from '../models/ServiceCenter.js';
import ServicePackage from '../models/ServicePackage.js';
import Booking, { ACTIVE_SLOT_STATUSES } from '../models/Booking.js';

const DEFAULT_SLOTS = ['09:00', '10:30', '12:00', '14:00', '15:30', '17:00'];

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const sanitizeCenter = (center) => {
  const { verificationDocuments, ...safe } = center;
  return {
    ...safe,
    rating: typeof safe.rating === 'number' ? safe.rating : 4.5,
    reviewCount: typeof safe.reviewCount === 'number' ? safe.reviewCount : 0,
    isAvailable: safe.isAvailable !== false,
    services: Array.isArray(safe.services) ? safe.services : [],
  };
};

export const createDiscoveryController = (modelOrDeps = ServiceCenter) => {
  const CenterModel = modelOrDeps?.CenterModel || modelOrDeps;
  const PackageModel = modelOrDeps?.PackageModel || ServicePackage;
  const BookingModel = modelOrDeps?.BookingModel || Booking;

  return {
  searchServiceCenters: async (req, res) => {
    try {
      const { q = '', location = '', serviceType = '', minRating, availableOnly } = req.query || {};

      // Enforce approved-only visibility regardless of query parameters
      const filter = { approvalStatus: 'approved' };

      const searchTerm = String(q).trim();
      if (searchTerm) {
        const regex = new RegExp(escapeRegex(searchTerm), 'i');
        filter.$or = [
          { name: regex },
          { description: regex },
          { 'address.city': regex },
          { 'address.state': regex },
        ];
      }

      const locationTerm = String(location).trim();
      if (locationTerm) {
        const locRegex = new RegExp(escapeRegex(locationTerm), 'i');
        filter.$and = [
          ...(filter.$and || []),
          {
            $or: [
              { 'address.city': locRegex },
              { 'address.state': locRegex },
              { 'address.postalCode': locRegex },
            ],
          },
        ];
      }

      const rawCenters = await CenterModel.find(filter)
        .select('-verificationDocuments')
        .sort({ createdAt: -1 })
        .lean();

      const minRatingNum = minRating !== undefined && minRating !== '' ? Number(minRating) : 0;
      const requireAvailable = availableOnly === 'true' || availableOnly === true;
      const typeFilter = String(serviceType).trim().toLowerCase();

      const centers = rawCenters
        .map(sanitizeCenter)
        .filter((c) => {
          if (minRatingNum > 0 && c.rating < minRatingNum) return false;
          if (requireAvailable && !c.isAvailable) return false;
          if (typeFilter && typeFilter !== 'all') {
            const matchesService = c.services.some((s) =>
              String(s.name || s.category || s).toLowerCase().includes(typeFilter)
            );
            const matchesDesc = String(c.description || '').toLowerCase().includes(typeFilter);
            if (!matchesService && !matchesDesc) return false;
          }
          return true;
        });

      return res.status(200).json({ centers, total: centers.length });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to search service centers.',
        error: error.message,
      });
    }
  },

  getCenterSlotAvailability: async (req, res) => {
    try {
      const { id } = req.params;
      const date = String(req.query?.date || new Date().toISOString().slice(0, 10)).trim();
      const packageId = String(req.query?.packageId || '').trim();

      if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({ message: 'date must be in YYYY-MM-DD format.' });
      }

      const center = await CenterModel.findOne({ _id: id, approvalStatus: 'approved' }).lean();
      if (!center || center.isAvailable === false) {
        return res.status(404).json({ message: 'Approved service center not found.' });
      }

      let baseSlots = DEFAULT_SLOTS;
      if (packageId && packageId !== 'standard' && typeof PackageModel?.findOne === 'function') {
        const pkg = await PackageModel.findOne({ _id: packageId, centerId: center._id }).lean();
        if (Array.isArray(pkg?.availableSlots) && pkg.availableSlots.length > 0) {
          baseSlots = pkg.availableSlots;
        }
      }

      const activeBookings = await BookingModel.find({
        centerId: center._id,
        scheduledDate: date,
        status: { $in: ACTIVE_SLOT_STATUSES },
      }).lean();

      const bookedSet = new Set(activeBookings.map((b) => String(b.timeSlot)));
      const slots = baseSlots.map((time) => ({
        time,
        available: !bookedSet.has(time),
      }));

      return res.status(200).json({ centerId: String(center._id), date, slots });
    } catch (error) {
      if (error?.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid service center ID.' });
      }
      return res.status(500).json({
        message: 'Failed to load slot availability.',
        error: error.message,
      });
    }
  },
  };
};

const defaultController = createDiscoveryController();
export const { searchServiceCenters, getCenterSlotAvailability } = defaultController;
