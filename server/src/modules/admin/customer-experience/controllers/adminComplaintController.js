import Complaint, {
  COMPLAINT_PRIORITIES,
  COMPLAINT_STATUSES,
} from '../models/Complaint.js';

export const createAdminComplaintController = (ComplaintModel = Complaint) => ({
  listComplaints: async (req, res) => {
    try {
      const { status = 'all', priority = 'all', category = 'all', q = '' } = req.query || {};
      const filter = {};
      if (status !== 'all') filter.status = String(status).trim();
      if (priority !== 'all') filter.priority = String(priority).trim();
      if (category !== 'all') filter.category = String(category).trim();

      const raw = await ComplaintModel.find(filter).sort({ createdAt: -1 }).lean();
      const term = String(q).trim().toLowerCase();

      const complaints = raw.filter((c) => {
        if (!term) return true;
        return (
          String(c.complaintNumber || '').toLowerCase().includes(term) ||
          String(c.title || '').toLowerCase().includes(term) ||
          String(c.customerName || '').toLowerCase().includes(term) ||
          String(c.centerName || '').toLowerCase().includes(term)
        );
      });

      return res.status(200).json({
        complaints,
        summary: {
          total: complaints.length,
          open: complaints.filter((c) => c.status === 'open').length,
          escalated: complaints.filter((c) => c.status === 'escalated').length,
          resolved: complaints.filter((c) => c.status === 'resolved' || c.status === 'closed').length,
          critical: complaints.filter((c) => c.priority === 'critical').length,
        },
      });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load complaints.',
        error: error.message,
      });
    }
  },

  createComplaint: async (req, res) => {
    try {
      const body = req.body || {};
      const title = String(body.title || '').trim();
      const customerName = String(body.customerName || '').trim();
      const priority = body.priority ? String(body.priority).trim() : 'medium';

      if (!title || !customerName) {
        return res.status(400).json({ message: 'title and customerName are required.' });
      }
      if (!COMPLAINT_PRIORITIES.includes(priority)) {
        return res.status(400).json({ message: 'Invalid complaint priority.' });
      }

      const complaint = await ComplaintModel.create({
        complaintNumber: `CMP-${Date.now().toString().slice(-6)}`,
        customerId: String(body.customerId || '').trim(),
        customerName,
        centerName: String(body.centerName || '').trim(),
        bookingId: String(body.bookingId || '').trim(),
        category: String(body.category || 'Service Quality').trim(),
        title,
        description: String(body.description || '').trim(),
        priority,
        status: 'open',
        statusHistory: [
          {
            status: 'open',
            note: 'Complaint logged.',
            updatedBy: req.user?.id || 'admin',
            timestamp: new Date(),
          },
        ],
      });

      return res.status(201).json({ complaint });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to create complaint.',
        error: error.message,
      });
    }
  },

  assignComplaint: async (req, res) => {
    try {
      const assigneeId = String(req.body?.assigneeId || '').trim();
      const assigneeName = String(req.body?.assigneeName || '').trim();
      if (!assigneeId || !assigneeName) {
        return res.status(400).json({ message: 'assigneeId and assigneeName are required.' });
      }

      const complaint = await ComplaintModel.findOne({ _id: req.params.id });
      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found.' });
      }

      complaint.assignedTo = { id: assigneeId, name: assigneeName };
      if (complaint.status === 'open') complaint.status = 'investigating';
      complaint.statusHistory = [
        ...(complaint.statusHistory || []),
        {
          status: complaint.status,
          note: `Assigned to ${assigneeName}.`,
          updatedBy: req.user?.id || 'admin',
          timestamp: new Date(),
        },
      ];

      await complaint.save();
      return res.status(200).json({ complaint });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to assign complaint.',
        error: error.message,
      });
    }
  },

  updateComplaintMeta: async (req, res) => {
    try {
      const { status, priority, note = '' } = req.body || {};
      if (status !== undefined && !COMPLAINT_STATUSES.includes(status)) {
        return res.status(400).json({ message: 'Invalid complaint status.' });
      }
      if (priority !== undefined && !COMPLAINT_PRIORITIES.includes(priority)) {
        return res.status(400).json({ message: 'Invalid complaint priority.' });
      }

      const complaint = await ComplaintModel.findOne({ _id: req.params.id });
      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found.' });
      }

      if (priority !== undefined) complaint.priority = priority;
      if (status !== undefined) complaint.status = status;

      complaint.statusHistory = [
        ...(complaint.statusHistory || []),
        {
          status: complaint.status,
          note:
            String(note).trim() ||
            `Updated${priority ? ` priority to ${priority}` : ''}${status ? ` status to ${status}` : ''}.`,
          updatedBy: req.user?.id || 'admin',
          timestamp: new Date(),
        },
      ];

      await complaint.save();
      return res.status(200).json({ complaint });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to update complaint.',
        error: error.message,
      });
    }
  },

  escalateComplaint: async (req, res) => {
    try {
      const escalatedTo = String(req.body?.escalatedTo || 'Senior CX Lead').trim();
      const reason = String(req.body?.reason || '').trim();
      if (!reason) {
        return res.status(400).json({ message: 'Escalation reason is required.' });
      }

      const complaint = await ComplaintModel.findOne({ _id: req.params.id });
      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found.' });
      }

      if (complaint.status === 'resolved' || complaint.status === 'closed') {
        return res.status(409).json({
          message: 'Resolved or closed complaints cannot be escalated.',
        });
      }

      complaint.status = 'escalated';
      complaint.escalationLevel = Math.min(3, (complaint.escalationLevel || 0) + 1);
      complaint.escalatedTo = escalatedTo;
      if (complaint.priority === 'low' || complaint.priority === 'medium') {
        complaint.priority = 'high';
      }
      complaint.statusHistory = [
        ...(complaint.statusHistory || []),
        {
          status: 'escalated',
          note: `Escalated (Level ${complaint.escalationLevel}) to ${escalatedTo}: ${reason}`,
          updatedBy: req.user?.id || 'admin',
          timestamp: new Date(),
        },
      ];

      await complaint.save();
      return res.status(200).json({ complaint });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to escalate complaint.',
        error: error.message,
      });
    }
  },

  resolveComplaint: async (req, res) => {
    try {
      const resolutionNotes = String(req.body?.resolutionNotes || '').trim();
      if (!resolutionNotes) {
        return res.status(400).json({ message: 'resolutionNotes are required.' });
      }

      const complaint = await ComplaintModel.findOne({ _id: req.params.id });
      if (!complaint) {
        return res.status(404).json({ message: 'Complaint not found.' });
      }

      complaint.status = 'resolved';
      complaint.resolutionNotes = resolutionNotes;
      complaint.resolvedBy = req.user?.id || 'admin';
      complaint.resolvedAt = new Date();
      complaint.statusHistory = [
        ...(complaint.statusHistory || []),
        {
          status: 'resolved',
          note: `Resolved: ${resolutionNotes}`,
          updatedBy: req.user?.id || 'admin',
          timestamp: new Date(),
        },
      ];

      await complaint.save();
      return res.status(200).json({ complaint });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to resolve complaint.',
        error: error.message,
      });
    }
  },
});

const defaultController = createAdminComplaintController();
export const {
  listComplaints,
  createComplaint,
  assignComplaint,
  updateComplaintMeta,
  escalateComplaint,
  resolveComplaint,
} = defaultController;
