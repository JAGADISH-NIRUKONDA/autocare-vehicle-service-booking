import express from 'express';
import { requireAuth, requireRole } from '../../../../../middleware/authMiddleware.js';
import { listAuditLogs } from '../controllers/adminAuditLogController.js';

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', listAuditLogs);

export default router;
