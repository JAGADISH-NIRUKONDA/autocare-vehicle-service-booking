import ServiceCenter from '../models/ServiceCenter.js';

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

export const createDiscoveryController = (CenterModel = ServiceCenter) => ({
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
});

const defaultController = createDiscoveryController();
export const { searchServiceCenters } = defaultController;
