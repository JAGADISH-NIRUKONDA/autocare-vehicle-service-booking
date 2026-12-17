import express from 'express';
import { requireAuth, requireRole } from '../../../../middleware/authMiddleware.js';
import {
  listComplaints,
  createComplaint,
  assignComplaint,
  updateComplaintMeta,
  escalateComplaint,
  resolveComplaint,
} from '../controllers/adminComplaintController.js';

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', listComplaints);
router.post('/', createComplaint);
router.patch('/:id/assign', assignComplaint);
router.patch('/:id', updateComplaintMeta);
router.post('/:id/escalate', escalateComplaint);
router.post('/:id/resolve', resolveComplaint);

export default router;
