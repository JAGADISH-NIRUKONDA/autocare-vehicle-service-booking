import SupportTicket, {
  TICKET_PRIORITIES,
} from '../modules/admin/customer-experience/models/SupportTicket.js';
import Complaint, {
  COMPLAINT_PRIORITIES,
} from '../modules/admin/customer-experience/models/Complaint.js';
import CustomerProfile from '../models/CustomerProfile.js';

export const createCustomerSupportController = ({
  TicketModel = SupportTicket,
  ComplaintModel = Complaint,
  ProfileModel = CustomerProfile,
} = {}) => ({
  listMyTickets: async (req, res) => {
    try {
      const tickets = await TicketModel.find({ customerId: req.customerId })
        .sort({ createdAt: -1 })
        .lean();
      return res.status(200).json({ tickets });
    } catch (error) {
      return res.status(500).json({ message: 'Failed to load support tickets.', error: error.message });
    }
  },

  createMyTicket: async (req, res) => {
    try {
      const body = req.body || {};
      const subject = String(body.subject || '').trim();
      const message = String(body.message || '').trim();
      const priority = body.priority ? String(body.priority).trim() : 'medium';

      if (!subject || !message) {
        return res.status(400).json({ message: 'subject and message are required.' });
      }
      if (!TICKET_PRIORITIES.includes(priority)) {
        return res.status(400).json({ message: 'Invalid ticket priority.' });
      }

      const profile =
        typeof ProfileModel?.findOne === 'function'
          ? await ProfileModel.findOne({ userId: req.customerId }).lean()
          : null;

      const customerName = profile?.fullName || String(body.customerName || 'AutoCare Customer').trim();
      const customerEmail = profile?.email || '';

      const ticket = await TicketModel.create({
        ticketNumber: `TKT-${Date.now().toString().slice(-6)}`,
        customerId: req.customerId,
        customerName,
        customerEmail,
        bookingId: String(body.bookingId || '').trim(),
        subject,
        category: String(body.category || 'General').trim(),
        priority,
        status: 'open',
        messages: [{ senderRole: 'customer', senderName: customerName, message }],
      });

      return res.status(201).json({ ticket });
    } catch (error) {
      return res.status(500).json({ message: 'Failed to create support ticket.', error: error.message });
    }
  },

  replyToMyTicket: async (req, res) => {
    try {
      const message = String(req.body?.message || '').trim();
      if (!message) {
        return res.status(400).json({ message: 'Reply message is required.' });
      }

      const ticket = await TicketModel.findOne({
        _id: req.params.id,
        customerId: req.customerId,
      });
      if (!ticket) {
        return res.status(404).json({ message: 'Support ticket not found.' });
      }

      ticket.messages = [
        ...(ticket.messages || []),
        {
          senderRole: 'customer',
          senderName: ticket.customerName || 'Customer',
          message,
          createdAt: new Date(),
        },
      ];
      if (ticket.status === 'waiting_customer') {
        ticket.status = 'in_progress';
      }

      await ticket.save();
      return res.status(201).json({ ticket });
    } catch (error) {
      return res.status(500).json({ message: 'Failed to send reply.', error: error.message });
    }
  },

  listMyComplaints: async (req, res) => {
    try {
      const complaints = await ComplaintModel.find({ customerId: req.customerId })
        .sort({ createdAt: -1 })
        .lean();
      return res.status(200).json({ complaints });
    } catch (error) {
      return res.status(500).json({ message: 'Failed to load complaints.', error: error.message });
    }
  },

  createMyComplaint: async (req, res) => {
    try {
      const body = req.body || {};
      const title = String(body.title || '').trim();
      const description = String(body.description || '').trim();
      const priority = body.priority ? String(body.priority).trim() : 'medium';

      if (!title || !description) {
        return res.status(400).json({ message: 'title and description are required.' });
      }
      if (!COMPLAINT_PRIORITIES.includes(priority)) {
        return res.status(400).json({ message: 'Invalid complaint priority.' });
      }

      const profile =
        typeof ProfileModel?.findOne === 'function'
          ? await ProfileModel.findOne({ userId: req.customerId }).lean()
          : null;

      const customerName = profile?.fullName || String(body.customerName || 'AutoCare Customer').trim();

      const complaint = await ComplaintModel.create({
        complaintNumber: `CMP-${Date.now().toString().slice(-6)}`,
        customerId: req.customerId,
        customerName,
        centerName: String(body.centerName || '').trim(),
        bookingId: String(body.bookingId || '').trim(),
        category: String(body.category || 'Service Quality').trim(),
        title,
        description,
        priority,
        status: 'open',
        statusHistory: [
          {
            status: 'open',
            note: 'Complaint submitted by customer.',
            updatedBy: 'customer',
            timestamp: new Date(),
          },
        ],
      });

      return res.status(201).json({ complaint });
    } catch (error) {
      return res.status(500).json({ message: 'Failed to submit complaint.', error: error.message });
    }
  },
});

const defaultController = createCustomerSupportController();
export const {
  listMyTickets,
  createMyTicket,
  replyToMyTicket,
  listMyComplaints,
  createMyComplaint,
} = defaultController;
