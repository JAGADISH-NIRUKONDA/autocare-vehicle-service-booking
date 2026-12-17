import SupportTicket, {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from '../models/SupportTicket.js';

export const computeResponseMinutes = (ticket) => {
  if (!ticket?.createdAt || !ticket?.firstResponseAt) return null;
  const diffMs = new Date(ticket.firstResponseAt).getTime() - new Date(ticket.createdAt).getTime();
  return Math.max(0, Math.round(diffMs / 60000));
};

const enrichTicket = (ticket) => ({
  ...ticket,
  responseTimeMinutes: computeResponseMinutes(ticket),
});

export const createAdminSupportTicketController = (TicketModel = SupportTicket) => ({
  listTickets: async (req, res) => {
    try {
      const { status = 'all', priority = 'all', q = '' } = req.query || {};
      const filter = {};
      if (status !== 'all') filter.status = String(status).trim();
      if (priority !== 'all') filter.priority = String(priority).trim();

      const raw = await TicketModel.find(filter).sort({ createdAt: -1 }).lean();
      const term = String(q).trim().toLowerCase();
      const filtered = raw
        .filter((t) => {
          if (!term) return true;
          return (
            String(t.subject || '').toLowerCase().includes(term) ||
            String(t.ticketNumber || '').toLowerCase().includes(term) ||
            String(t.customerName || '').toLowerCase().includes(term) ||
            String(t.assignedAgent?.name || '').toLowerCase().includes(term)
          );
        })
        .map(enrichTicket);

      const responded = filtered.filter((t) => t.responseTimeMinutes !== null);
      const avgFirstResponseMinutes =
        responded.length > 0
          ? Math.round(
              responded.reduce((sum, t) => sum + t.responseTimeMinutes, 0) / responded.length
            )
          : 0;

      return res.status(200).json({
        tickets: filtered,
        summary: {
          total: filtered.length,
          open: filtered.filter((t) => t.status === 'open').length,
          inProgress: filtered.filter((t) => t.status === 'in_progress').length,
          urgent: filtered.filter((t) => t.priority === 'urgent').length,
          avgFirstResponseMinutes,
        },
      });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load support tickets.',
        error: error.message,
      });
    }
  },

  createTicket: async (req, res) => {
    try {
      const body = req.body || {};
      const subject = String(body.subject || '').trim();
      const customerName = String(body.customerName || '').trim();
      const priority = body.priority ? String(body.priority).trim() : 'medium';

      if (!subject || !customerName) {
        return res.status(400).json({ message: 'subject and customerName are required.' });
      }
      if (!TICKET_PRIORITIES.includes(priority)) {
        return res.status(400).json({ message: 'Invalid ticket priority.' });
      }

      const initialMsg = String(body.message || '').trim();
      const ticket = await TicketModel.create({
        ticketNumber: `TKT-${Date.now().toString().slice(-6)}`,
        customerId: String(body.customerId || '').trim(),
        customerName,
        customerEmail: String(body.customerEmail || '').trim(),
        bookingId: String(body.bookingId || '').trim(),
        subject,
        category: String(body.category || 'General').trim(),
        priority,
        status: 'open',
        attachments: Array.isArray(body.attachments) ? body.attachments : [],
        messages: initialMsg
          ? [{ senderRole: 'customer', senderName: customerName, message: initialMsg }]
          : [],
      });

      return res.status(201).json({ ticket: enrichTicket(ticket.toObject ? ticket.toObject() : ticket) });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to create support ticket.',
        error: error.message,
      });
    }
  },

  getTicketDetails: async (req, res) => {
    try {
      const ticket = await TicketModel.findOne({ _id: req.params.id }).lean();
      if (!ticket) {
        return res.status(404).json({ message: 'Support ticket not found.' });
      }
      return res.status(200).json({ ticket: enrichTicket(ticket) });
    } catch (error) {
      if (error?.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid ticket ID.' });
      }
      return res.status(500).json({
        message: 'Failed to load support ticket.',
        error: error.message,
      });
    }
  },

  assignTicket: async (req, res) => {
    try {
      const agentId = String(req.body?.agentId || '').trim();
      const agentName = String(req.body?.agentName || '').trim();
      if (!agentId || !agentName) {
        return res.status(400).json({ message: 'agentId and agentName are required.' });
      }

      const ticket = await TicketModel.findOne({ _id: req.params.id });
      if (!ticket) {
        return res.status(404).json({ message: 'Support ticket not found.' });
      }

      ticket.assignedAgent = { id: agentId, name: agentName };
      if (ticket.status === 'open') ticket.status = 'in_progress';
      await ticket.save();

      return res.status(200).json({ ticket: enrichTicket(ticket.toObject ? ticket.toObject() : ticket) });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to assign support ticket.',
        error: error.message,
      });
    }
  },

  updateTicketMeta: async (req, res) => {
    try {
      const { status, priority } = req.body || {};
      if (status !== undefined && !TICKET_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Invalid ticket status.' });
      }
      if (priority !== undefined && !TICKET_PRIORITIES.includes(priority)) {
        return res.status(400).json({ message: 'Invalid ticket priority.' });
      }

      const ticket = await TicketModel.findOne({ _id: req.params.id });
      if (!ticket) {
        return res.status(404).json({ message: 'Support ticket not found.' });
      }

      if (status !== undefined) {
        ticket.status = status;
        if ((status === 'resolved' || status === 'closed') && !ticket.resolvedAt) {
          ticket.resolvedAt = new Date();
        }
      }
      if (priority !== undefined) {
        ticket.priority = priority;
      }

      await ticket.save();
      return res.status(200).json({ ticket: enrichTicket(ticket.toObject ? ticket.toObject() : ticket) });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to update support ticket.',
        error: error.message,
      });
    }
  },

  addTicketReply: async (req, res) => {
    try {
      const message = String(req.body?.message || '').trim();
      const senderRole = req.body?.senderRole === 'customer' ? 'customer' : 'agent';
      const senderName = String(req.body?.senderName || 'Support Agent').trim();
      const attachments = Array.isArray(req.body?.attachments) ? req.body.attachments : [];

      if (!message) {
        return res.status(400).json({ message: 'Reply message is required.' });
      }

      const ticket = await TicketModel.findOne({ _id: req.params.id });
      if (!ticket) {
        return res.status(404).json({ message: 'Support ticket not found.' });
      }

      const now = new Date();
      ticket.messages = [
        ...(ticket.messages || []),
        { senderRole, senderName, message, attachments, createdAt: now },
      ];

      if (senderRole === 'agent') {
        if (!ticket.firstResponseAt) ticket.firstResponseAt = now;
        if (ticket.status === 'open') ticket.status = 'in_progress';
      }

      await ticket.save();
      return res.status(201).json({ ticket: enrichTicket(ticket.toObject ? ticket.toObject() : ticket) });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to add reply.',
        error: error.message,
      });
    }
  },
});

const defaultController = createAdminSupportTicketController();
export const {
  listTickets,
  createTicket,
  getTicketDetails,
  assignTicket,
  updateTicketMeta,
  addTicketReply,
} = defaultController;
