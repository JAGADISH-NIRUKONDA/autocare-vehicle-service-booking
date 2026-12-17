import express from 'express';
import { requireAuth, requireRole } from '../../../../middleware/authMiddleware.js';
import {
  listNotifications,
  listTemplates,
  createTemplate,
  sendNotification,
  updateDeliveryStatus,
  retryFailedNotification,
} from '../controllers/adminNotificationController.js';

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', listNotifications);
router.get('/templates', listTemplates);
router.post('/templates', createTemplate);
router.post('/send', sendNotification);
router.patch('/:id/status', updateDeliveryStatus);
router.post('/:id/retry', retryFailedNotification);

export default router;
