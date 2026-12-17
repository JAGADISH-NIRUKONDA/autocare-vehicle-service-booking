import CustomerProfile from '../models/CustomerProfile.js';
import ServiceCenter from '../models/ServiceCenter.js';

export const createCustomerFavoriteController = ({
  ProfileModel = CustomerProfile,
  CenterModel = ServiceCenter,
} = {}) => ({
  listFavorites: async (req, res) => {
    try {
      const profile = await ProfileModel.findOne({ userId: req.customerId }).lean();
      const favoriteIds = Array.isArray(profile?.favoriteCenterIds)
        ? profile.favoriteCenterIds
        : [];

      if (favoriteIds.length === 0) {
        return res.status(200).json({ favoriteIds: [], centers: [] });
      }

      const centers = await CenterModel.find({
        _id: { $in: favoriteIds },
        approvalStatus: 'approved',
      })
        .select('-verificationDocuments')
        .lean();

      return res.status(200).json({ favoriteIds, centers });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load favorite centers.',
        error: error.message,
      });
    }
  },

  addFavorite: async (req, res) => {
    try {
      const centerId = String(req.params.centerId || '').trim();
      const center = await CenterModel.findOne({
        _id: centerId,
        approvalStatus: 'approved',
      }).lean();

      if (!center) {
        return res.status(404).json({ message: 'Approved service center not found.' });
      }

      const profile = await ProfileModel.findOneAndUpdate(
        { userId: req.customerId },
        {
          $addToSet: { favoriteCenterIds: centerId },
          $setOnInsert: { userId: req.customerId },
        },
        { new: true, upsert: true }
      );

      return res.status(200).json({ favoriteIds: profile.favoriteCenterIds || [centerId] });
    } catch (error) {
      if (error?.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid service center ID.' });
      }
      return res.status(500).json({
        message: 'Failed to save favorite center.',
        error: error.message,
      });
    }
  },

  removeFavorite: async (req, res) => {
    try {
      const centerId = String(req.params.centerId || '').trim();
      const profile = await ProfileModel.findOneAndUpdate(
        { userId: req.customerId },
        { $pull: { favoriteCenterIds: centerId } },
        { new: true }
      );

      return res.status(200).json({ favoriteIds: profile?.favoriteCenterIds || [] });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to remove favorite center.',
        error: error.message,
      });
    }
  },
});

const defaultController = createCustomerFavoriteController();
export const { listFavorites, addFavorite, removeFavorite } = defaultController;
