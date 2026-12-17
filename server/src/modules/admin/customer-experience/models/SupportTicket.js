import mongoose from 'mongoose';

export const TICKET_PRIORITIES = ['low', 'medium', 'high', 'urgent'];
export const TICKET_STATUSES = ['open', 'in_progress', 'waiting_customer', 'resolved', 'closed'];

const attachmentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    url: { type: String, required: true, trim: true },
    mimeType: { type: String, trim: true, default: 'application/octet-stream' },
  },
  { _id: true }
);

const ticketMessageSchema = new mongoose.Schema(
  {
    senderRole: { type: String, enum: ['customer', 'agent'], required: true },
    senderName: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    attachments: { type: [attachmentSchema], default: [] },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const supportTicketSchema = new mongoose.Schema(
  {
    ticketNumber: { type: String, required: true, unique: true, index: true },
    customerId: { type: String, trim: true, default: '', index: true },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, trim: true, default: '' },
    bookingId: { type: String, trim: true, default: '' },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    category: { type: String, trim: true, default: 'General', maxlength: 60 },
    priority: { type: String, enum: TICKET_PRIORITIES, default: 'medium' },
    status: { type: String, enum: TICKET_STATUSES, default: 'open' },
    assignedAgent: {
      id: { type: String, trim: true, default: '' },
      name: { type: String, trim: true, default: '' },
    },
    attachments: { type: [attachmentSchema], default: [] },
    messages: { type: [ticketMessageSchema], default: [] },
    firstResponseAt: { type: Date, default: null },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const SupportTicket =
  mongoose.models.SupportTicket || mongoose.model('SupportTicket', supportTicketSchema);

export default SupportTicket;
