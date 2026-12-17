import Campaign from '../modules/admin/customer-experience/models/Campaign.js';

export const computePromoDiscount = (campaign, baseAmount) => {
  const base = Math.max(0, Number(baseAmount || 0));
  if (!campaign || base <= 0) return 0;

  let discount = 0;
  if (campaign.discountType === 'percentage') {
    discount = (base * Number(campaign.discountValue || 0)) / 100;
  } else if (campaign.discountType === 'flat') {
    discount = Number(campaign.discountValue || 0);
  }

  return Math.min(base, Math.round(discount * 100) / 100);
};

export const isOfferActive = (campaign, now = new Date()) => {
  if (!campaign || campaign.status !== 'active' || !campaign.promoCode) return false;
  if (campaign.endsAt && new Date(campaign.endsAt).getTime() < now.getTime()) return false;
  return true;
};

export const createCustomerOfferController = (CampaignModel = Campaign) => ({
  listActiveOffers: async (_req, res) => {
    try {
      const now = new Date();
      const raw = await CampaignModel.find({
        status: 'active',
        promoCode: { $ne: '' },
      })
        .sort({ createdAt: -1 })
        .lean();

      const offers = raw
        .filter((c) => isOfferActive(c, now))
        .map((c) => ({
          _id: String(c._id),
          title: c.title,
          description: c.description || '',
          promoCode: c.promoCode,
          discountType: c.discountType,
          discountValue: c.discountValue,
          endsAt: c.endsAt || null,
        }));

      return res.status(200).json({ offers });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load active offers.',
        error: error.message,
      });
    }
  },

  validatePromoCode: async (req, res) => {
    try {
      const promoCode = String(req.body?.promoCode || '').trim().toUpperCase();
      const amount = Number(req.body?.amount || 0);

      if (!promoCode) {
        return res.status(400).json({ message: 'promoCode is required.' });
      }

      const campaign = await CampaignModel.findOne({
        promoCode,
        status: 'active',
      }).lean();

      if (!isOfferActive(campaign)) {
        return res.status(404).json({ message: 'Promo code is invalid or expired.' });
      }

      const discountAmount = computePromoDiscount(campaign, amount);
      const finalAmount = Math.max(0, Math.round((amount - discountAmount) * 100) / 100);

      return res.status(200).json({
        valid: true,
        promoCode: campaign.promoCode,
        campaignTitle: campaign.title,
        discountType: campaign.discountType,
        discountValue: campaign.discountValue,
        discountAmount,
        finalAmount,
      });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to validate promo code.',
        error: error.message,
      });
    }
  },
});

const defaultController = createCustomerOfferController();
export const { listActiveOffers, validatePromoCode } = defaultController;
