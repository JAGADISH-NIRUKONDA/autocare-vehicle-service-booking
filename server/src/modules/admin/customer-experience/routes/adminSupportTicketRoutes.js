import express from 'express';
import { requireAuth, requireRole } from '../../../../middleware/authMiddleware.js';
import {
  listTickets,
  createTicket,
  getTicketDetails,
  assignTicket,
  updateTicketMeta,
  addTicketReply,
} from '../controllers/adminSupportTicketController.js';

const router = express.Router();

router.use(requireAuth, requireRole('admin'));

router.get('/', listTickets);
router.post('/', createTicket);
router.get('/:id', getTicketDetails);
router.patch('/:id/assign', assignTicket);
router.patch('/:id', updateTicketMeta);
router.post('/:id/messages', addTicketReply);

export default router;
