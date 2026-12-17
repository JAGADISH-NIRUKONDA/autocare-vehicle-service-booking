import {
  OperationalNotification,
  NotificationTemplate,
  NOTIFICATION_CHANNELS,
  DELIVERY_STATUSES,
} from '../models/OperationalNotification.js';

export const createAdminNotificationController = ({
  NotificationModel = OperationalNotification,
  TemplateModel = NotificationTemplate,
} = {}) => ({
  listNotifications: async (req, res) => {
    try {
      const { status = 'all', channel = 'all', q = '' } = req.query || {};
      const filter = {};
      if (status !== 'all') filter.deliveryStatus = String(status).trim();
      if (channel !== 'all') filter.channel = String(channel).trim();

      const raw = await NotificationModel.find(filter).sort({ createdAt: -1 }).lean();
      const term = String(q).trim().toLowerCase();

      const notifications = raw.filter((n) => {
        if (!term) return true;
        return (
          String(n.title || '').toLowerCase().includes(term) ||
          String(n.body || '').toLowerCase().includes(term) ||
          (n.recipientIds || []).some((r) => String(r).toLowerCase().includes(term))
        );
      });

      return res.status(200).json({
        notifications,
        summary: {
          total: notifications.length,
          delivered: notifications.filter((n) => n.deliveryStatus === 'delivered' || n.deliveryStatus === 'sent').length,
          scheduled: notifications.filter((n) => n.deliveryStatus === 'scheduled').length,
          failed: notifications.filter((n) => n.deliveryStatus === 'failed').length,
        },
      });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load operational notifications.',
        error: error.message,
      });
    }
  },

  listTemplates: async (_req, res) => {
    try {
      const templates = await TemplateModel.find({}).sort({ createdAt: -1 }).lean();
      return res.status(200).json({ templates });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load notification templates.',
        error: error.message,
      });
    }
  },

  createTemplate: async (req, res) => {
    try {
      const body = req.body || {};
      const name = String(body.name || '').trim();
      const subject = String(body.subject || '').trim();
      const text = String(body.body || '').trim();
      const channel = body.channel ? String(body.channel).trim() : 'in_app';

      if (!name || !subject || !text) {
        return res.status(400).json({ message: 'name, subject, and body are required.' });
      }
      if (!NOTIFICATION_CHANNELS.includes(channel)) {
        return res.status(400).json({ message: 'Invalid notification channel.' });
      }

      const template = await TemplateModel.create({
        name,
        channel,
        subject,
        body: text,
        createdBy: req.user?.id || 'admin',
      });

      return res.status(201).json({ template });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to create notification template.',
        error: error.message,
      });
    }
  },

  sendNotification: async (req, res) => {
    try {
      const body = req.body || {};
      const title = String(body.title || '').trim();
      const text = String(body.body || '').trim();
      const channel = body.channel ? String(body.channel).trim() : 'in_app';
      const recipientIds = Array.isArray(body.recipientIds)
        ? body.recipientIds.map((r) => String(r).trim()).filter(Boolean)
        : [];

      if (!title || !text || recipientIds.length === 0) {
        return res.status(400).json({
          message: 'title, body, and at least one recipientId are required.',
        });
      }
      if (!NOTIFICATION_CHANNELS.includes(channel)) {
        return res.status(400).json({ message: 'Invalid notification channel.' });
      }

      const scheduledFor = body.scheduledFor ? new Date(body.scheduledFor) : null;
      if (scheduledFor && Number.isNaN(scheduledFor.getTime())) {
        return res.status(400).json({ message: 'Invalid scheduledFor date.' });
      }

      const isScheduled = scheduledFor && scheduledFor.getTime() > Date.now();
      const simulatedFail = Boolean(body.simulateFailure);

      const notification = await NotificationModel.create({
        title,
        body: text,
        channel,
        templateId: String(body.templateId || '').trim(),
        recipientIds,
        deliveryStatus: simulatedFail ? 'failed' : isScheduled ? 'scheduled' : 'delivered',
        scheduledFor: isScheduled ? scheduledFor : null,
        sentAt: isScheduled || simulatedFail ? null : new Date(),
        failureReason: simulatedFail ? 'Simulated gateway timeout' : '',
        createdBy: req.user?.id || 'admin',
      });

      return res.status(201).json({ notification });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to dispatch notification.',
        error: error.message,
      });
    }
  },

  updateDeliveryStatus: async (req, res) => {
    try {
      const deliveryStatus = String(req.body?.deliveryStatus || '').trim();
      const failureReason = String(req.body?.failureReason || '').trim();
      if (!DELIVERY_STATUSES.includes(deliveryStatus)) {
        return res.status(400).json({ message: 'Invalid deliveryStatus.' });
      }

      const notification = await NotificationModel.findOne({ _id: req.params.id });
      if (!notification) {
        return res.status(404).json({ message: 'Notification not found.' });
      }

      notification.deliveryStatus = deliveryStatus;
      notification.failureReason = deliveryStatus === 'failed' ? failureReason || 'Delivery failed' : '';
      if (deliveryStatus === 'sent' || deliveryStatus === 'delivered') {
        notification.sentAt = notification.sentAt || new Date();
      }
      await notification.save();

      return res.status(200).json({ notification });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to update delivery status.',
        error: error.message,
      });
    }
  },

  retryFailedNotification: async (req, res) => {
    try {
      const notification = await NotificationModel.findOne({ _id: req.params.id });
      if (!notification) {
        return res.status(404).json({ message: 'Notification not found.' });
      }

      if (notification.deliveryStatus !== 'failed') {
        return res.status(409).json({
          message: 'Only failed notifications can be retried.',
        });
      }

      notification.retryCount = (notification.retryCount || 0) + 1;
      notification.deliveryStatus = 'delivered';
      notification.failureReason = '';
      notification.sentAt = new Date();
      await notification.save();

      return res.status(200).json({ notification });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to retry notification.',
        error: error.message,
      });
    }
  },
});

const defaultController = createAdminNotificationController();
export const {
  listNotifications,
  listTemplates,
  createTemplate,
  sendNotification,
  updateDeliveryStatus,
  retryFailedNotification,
} = defaultController;
