import express from 'express';
import { requireAuth, requireRole } from '../../../../../middleware/authMiddleware.js';
import {
  listAuditLogs,
  getAuditLogById,
  exportAuditLogsCsv,
} from '../controllers/adminAuditLogController.js';

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', listAuditLogs);
router.get('/export', exportAuditLogsCsv);
router.get('/:id', getAuditLogById);

export default router;
