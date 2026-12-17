import express from 'express';
import { requireAuth, requireRole } from '../../../../middleware/authMiddleware.js';
import {
  listCustomers,
  getCustomerDetails,
  updateCustomerStatus,
} from '../controllers/adminCustomerController.js';

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', listCustomers);
router.get('/:id', getCustomerDetails);
router.patch('/:id/status', updateCustomerStatus);

export default router;
