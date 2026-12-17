import mongoose from 'mongoose';
import ServiceCenter from '../models/ServiceCenter.js';
import ServicePackage from '../models/ServicePackage.js';

const sanitizeCenter = (center) => {
  if (!center) return null;
  const { verificationDocuments, ...safe } = center;
  return {
    ...safe,
    rating: typeof safe.rating === 'number' ? safe.rating : 4.5,
    reviewCount: typeof safe.reviewCount === 'number' ? safe.reviewCount : 0,
    isAvailable: safe.isAvailable !== false,
  };
};

export const createServiceDetailController = ({
  CenterModel = ServiceCenter,
  PackageModel = ServicePackage,
} = {}) => ({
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
        const packages = await PackageModel.find({ centerId: center._id, isActive: { $ne: false } })
          .sort({ priceEstimate: 1 })
          .lean();

        return res.status(200).json({
          center: sanitizeCenter(center),
          packages,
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

      const packages = await PackageModel.find({
        centerId: pkgCenter._id,
        isActive: { $ne: false },
      })
        .sort({ priceEstimate: 1 })
        .lean();

      return res.status(200).json({
        center: sanitizeCenter(pkgCenter),
        packages,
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
});

const defaultController = createServiceDetailController();
export const { getServiceDetail } = defaultController;
