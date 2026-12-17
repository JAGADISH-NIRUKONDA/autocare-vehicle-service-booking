import express from 'express';
import { requireAuth, requireRole } from '../../../../../middleware/authMiddleware.js';
import { getPlatformOverview } from '../controllers/adminOverviewController.js';

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', getPlatformOverview);

export default router;
