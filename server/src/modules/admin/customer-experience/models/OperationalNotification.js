import mongoose from 'mongoose';

export const NOTIFICATION_CHANNELS = ['in_app', 'email', 'sms'];
export const DELIVERY_STATUSES = ['queued', 'scheduled', 'sent', 'delivered', 'failed'];

const notificationTemplateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    channel: { type: String, enum: NOTIFICATION_CHANNELS, default: 'in_app' },
    subject: { type: String, required: true, trim: true, maxlength: 160 },
    body: { type: String, required: true, trim: true, maxlength: 1500 },
    createdBy: { type: String, trim: true, default: 'admin' },
  },
  { timestamps: true }
);

const operationalNotificationSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    body: { type: String, required: true, trim: true, maxlength: 1500 },
    channel: { type: String, enum: NOTIFICATION_CHANNELS, default: 'in_app' },
    templateId: { type: String, trim: true, default: '' },
    recipientIds: { type: [String], required: true, default: [] },
    deliveryStatus: {
      type: String,
      enum: DELIVERY_STATUSES,
      default: 'sent',
      index: true,
    },
    scheduledFor: { type: Date, default: null },
    sentAt: { type: Date, default: null },
    failureReason: { type: String, trim: true, default: '' },
    retryCount: { type: Number, default: 0 },
    createdBy: { type: String, trim: true, default: 'admin' },
  },
  { timestamps: true }
);

export const NotificationTemplate =
  mongoose.models.NotificationTemplate ||
  mongoose.model('NotificationTemplate', notificationTemplateSchema);

export const OperationalNotification =
  mongoose.models.OperationalNotification ||
  mongoose.model('OperationalNotification', operationalNotificationSchema);
