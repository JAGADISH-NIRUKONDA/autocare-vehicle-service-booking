import mongoose from 'mongoose';

export const MODERATION_STATUSES = ['published', 'flagged', 'hidden'];

const reviewModerationSchema = new mongoose.Schema(
  {
    reviewId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Review',
      required: true,
      unique: true,
      index: true,
    },
    moderationStatus: {
      type: String,
      enum: MODERATION_STATUSES,
      default: 'published',
    },
    flagReason: { type: String, trim: true, default: '', maxlength: 500 },
    moderationNote: { type: String, trim: true, default: '', maxlength: 500 },
    moderatedBy: { type: String, trim: true, default: '' },
    moderatedAt: { type: Date, default: null },
    officialResponse: {
      text: { type: String, trim: true, default: '', maxlength: 800 },
      respondedBy: { type: String, trim: true, default: '' },
      respondedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

const ReviewModeration =
  mongoose.models.ReviewModeration ||
  mongoose.model('ReviewModeration', reviewModerationSchema);

export default ReviewModeration;
