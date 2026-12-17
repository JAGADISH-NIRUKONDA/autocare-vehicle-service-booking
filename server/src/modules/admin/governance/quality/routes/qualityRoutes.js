import express from 'express';
import { requireAuth, requireRole } from '../../../../../middleware/authMiddleware.js';
import {
  getCustomerSatisfaction,
  getServiceCenterPerformance,
  getMechanicPerformance,
  getBookingQualityAnalytics,
} from '../controllers/qualityController.js';

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

router.get('/satisfaction', getCustomerSatisfaction);
router.get('/service-centers/performance', getServiceCenterPerformance);
router.get('/mechanics/performance', getMechanicPerformance);
router.get('/bookings', getBookingQualityAnalytics);

export default router;
