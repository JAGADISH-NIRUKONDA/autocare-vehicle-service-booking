import Campaign, {
  AUDIENCE_SEGMENTS,
  CAMPAIGN_STATUSES,
  DISCOUNT_TYPES,
} from '../models/Campaign.js';
import CustomerProfile from '../../../../models/CustomerProfile.js';

export const computeConversionRate = (metrics = {}) => {
  const delivered = Number(metrics.delivered || 0);
  const redeemed = Number(metrics.redeemed || 0);
  if (delivered <= 0) return 0;
  return Math.round((redeemed / delivered) * 1000) / 10;
};

const enrichCampaign = (campaign) => ({
  ...campaign,
  conversionRate: computeConversionRate(campaign.metrics),
});

export const createAdminCampaignController = ({
  CampaignModel = Campaign,
  ProfileModel = CustomerProfile,
} = {}) => ({
  listCampaigns: async (req, res) => {
    try {
      const { status = 'all', audience = 'all', q = '' } = req.query || {};
      const filter = {};
      if (status !== 'all') filter.status = String(status).trim();
      if (audience !== 'all') filter.audienceSegment = String(audience).trim();

      const raw = await CampaignModel.find(filter).sort({ createdAt: -1 }).lean();
      const term = String(q).trim().toLowerCase();

      const campaigns = raw
        .filter((c) => {
          if (!term) return true;
          return (
            String(c.title || '').toLowerCase().includes(term) ||
            String(c.promoCode || '').toLowerCase().includes(term) ||
            String(c.audienceSegment || '').toLowerCase().includes(term)
          );
        })
        .map(enrichCampaign);

      const totalSent = campaigns.reduce((s, c) => s + Number(c.metrics?.sent || 0), 0);
      const totalRedeemed = campaigns.reduce((s, c) => s + Number(c.metrics?.redeemed || 0), 0);
      const totalRevenue = campaigns.reduce(
        (s, c) => s + Number(c.metrics?.revenueGenerated || 0),
        0
      );

      return res.status(200).json({
        campaigns,
        summary: {
          total: campaigns.length,
          active: campaigns.filter((c) => c.status === 'active').length,
          scheduled: campaigns.filter((c) => c.status === 'scheduled').length,
          totalSent,
          totalRedeemed,
          totalRevenue,
        },
      });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load campaigns.',
        error: error.message,
      });
    }
  },

  createCampaign: async (req, res) => {
    try {
      const body = req.body || {};
      const title = String(body.title || '').trim();
      const audienceSegment = body.audienceSegment
        ? String(body.audienceSegment).trim()
        : 'all_customers';
      const discountType = body.discountType ? String(body.discountType).trim() : 'percentage';
      const discountValue = Number(body.discountValue || 0);

      if (!title) {
        return res.status(400).json({ message: 'Campaign title is required.' });
      }
      if (!AUDIENCE_SEGMENTS.includes(audienceSegment)) {
        return res.status(400).json({ message: 'Invalid audienceSegment.' });
      }
      if (!DISCOUNT_TYPES.includes(discountType) || discountValue < 0) {
        return res.status(400).json({ message: 'Invalid discount configuration.' });
      }
      if (discountType === 'percentage' && discountValue > 100) {
        return res.status(400).json({ message: 'Percentage discount cannot exceed 100.' });
      }

      const scheduledFor = body.scheduledFor ? new Date(body.scheduledFor) : null;
      if (scheduledFor && Number.isNaN(scheduledFor.getTime())) {
        return res.status(400).json({ message: 'Invalid scheduledFor date.' });
      }

      const isScheduled = scheduledFor && scheduledFor.getTime() > Date.now();
      const profileCount =
        typeof ProfileModel.countDocuments === 'function'
          ? await ProfileModel.countDocuments({})
          : 0;
      const targetCount = Number(body.targetCount || profileCount || 0);

      const campaign = await CampaignModel.create({
        title,
        description: String(body.description || '').trim(),
        channel: String(body.channel || 'email').trim(),
        audienceSegment,
        targetCount,
        promoCode: String(body.promoCode || '').trim().toUpperCase(),
        discountType,
        discountValue,
        status: isScheduled ? 'scheduled' : 'active',
        scheduledFor: isScheduled ? scheduledFor : null,
        endsAt: body.endsAt ? new Date(body.endsAt) : null,
        metrics: isScheduled
          ? { sent: 0, delivered: 0, failed: 0, opened: 0, clicked: 0, redeemed: 0, revenueGenerated: 0 }
          : {
              sent: targetCount,
              delivered: targetCount,
              failed: 0,
              opened: 0,
              clicked: 0,
              redeemed: 0,
              revenueGenerated: 0,
            },
        createdBy: req.user?.id || 'admin',
      });

      const plain = campaign.toObject ? campaign.toObject() : campaign;
      return res.status(201).json({ campaign: enrichCampaign(plain) });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to create campaign.',
        error: error.message,
      });
    }
  },

  updateCampaignStatus: async (req, res) => {
    try {
      const status = String(req.body?.status || '').trim();
      if (!CAMPAIGN_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Invalid campaign status.' });
      }

      const campaign = await CampaignModel.findOne({ _id: req.params.id });
      if (!campaign) {
        return res.status(404).json({ message: 'Campaign not found.' });
      }

      campaign.status = status;
      if (status === 'active' && (campaign.metrics?.sent || 0) === 0 && campaign.targetCount > 0) {
        campaign.metrics = {
          ...(campaign.metrics || {}),
          sent: campaign.targetCount,
          delivered: campaign.targetCount,
        };
      }
      await campaign.save();

      const plain = campaign.toObject ? campaign.toObject() : campaign;
      return res.status(200).json({ campaign: enrichCampaign(plain) });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to update campaign status.',
        error: error.message,
      });
    }
  },

  getCampaignReport: async (req, res) => {
    try {
      const campaign = await CampaignModel.findOne({ _id: req.params.id }).lean();
      if (!campaign) {
        return res.status(404).json({ message: 'Campaign not found.' });
      }

      const m = campaign.metrics || {};
      const sent = Number(m.sent || 0);
      const delivered = Number(m.delivered || 0);
      const opened = Number(m.opened || 0);
      const clicked = Number(m.clicked || 0);
      const redeemed = Number(m.redeemed || 0);

      return res.status(200).json({
        report: {
          campaignId: String(campaign._id),
          title: campaign.title,
          channel: campaign.channel,
          audienceSegment: campaign.audienceSegment,
          promoCode: campaign.promoCode,
          status: campaign.status,
          sent,
          delivered,
          failed: Number(m.failed || 0),
          deliveryRate: sent > 0 ? Math.round((delivered / sent) * 1000) / 10 : 0,
          openRate: delivered > 0 ? Math.round((opened / delivered) * 1000) / 10 : 0,
          clickRate: delivered > 0 ? Math.round((clicked / delivered) * 1000) / 10 : 0,
          conversionRate: computeConversionRate(m),
          redeemed,
          revenueGenerated: Number(m.revenueGenerated || 0),
        },
      });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to generate campaign report.',
        error: error.message,
      });
    }
  },
});

const defaultController = createAdminCampaignController();
export const { listCampaigns, createCampaign, updateCampaignStatus, getCampaignReport } =
  defaultController;
