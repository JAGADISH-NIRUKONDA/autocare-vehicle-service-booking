import express from 'express';
import { requireAuth, requireRole } from '../../../../middleware/authMiddleware.js';
import {
  listCampaigns,
  createCampaign,
  updateCampaignStatus,
  getCampaignReport,
} from '../controllers/adminCampaignController.js';

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', listCampaigns);
router.post('/', createCampaign);
router.patch('/:id/status', updateCampaignStatus);
router.get('/:id/report', getCampaignReport);

export default router;
