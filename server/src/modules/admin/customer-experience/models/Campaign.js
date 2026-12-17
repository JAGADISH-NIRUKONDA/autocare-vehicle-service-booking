import mongoose from 'mongoose';

export const CAMPAIGN_STATUSES = ['draft', 'scheduled', 'active', 'paused', 'completed'];
export const AUDIENCE_SEGMENTS = [
  'all_customers',
  'frequent_bookers',
  'inactive_customers',
  'new_signups',
  'vip_spenders',
];
export const DISCOUNT_TYPES = ['none', 'percentage', 'flat'];

const campaignSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    description: { type: String, trim: true, default: '', maxlength: 1000 },
    channel: { type: String, enum: ['in_app', 'email', 'sms', 'multi'], default: 'email' },
    audienceSegment: { type: String, enum: AUDIENCE_SEGMENTS, default: 'all_customers' },
    targetCount: { type: Number, default: 0, min: 0 },
    promoCode: { type: String, trim: true, uppercase: true, default: '', maxlength: 32 },
    discountType: { type: String, enum: DISCOUNT_TYPES, default: 'percentage' },
    discountValue: { type: Number, default: 0, min: 0 },
    status: { type: String, enum: CAMPAIGN_STATUSES, default: 'draft', index: true },
    scheduledFor: { type: Date, default: null },
    endsAt: { type: Date, default: null },
    metrics: {
      sent: { type: Number, default: 0 },
      delivered: { type: Number, default: 0 },
      failed: { type: Number, default: 0 },
      opened: { type: Number, default: 0 },
      clicked: { type: Number, default: 0 },
      redeemed: { type: Number, default: 0 },
      revenueGenerated: { type: Number, default: 0 },
    },
    createdBy: { type: String, trim: true, default: 'admin' },
  },
  { timestamps: true }
);

const Campaign = mongoose.models.Campaign || mongoose.model('Campaign', campaignSchema);

export default Campaign;
