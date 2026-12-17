import mongoose from 'mongoose';

export const COMPLAINT_PRIORITIES = ['low', 'medium', 'high', 'critical'];
export const COMPLAINT_STATUSES = [
  'open',
  'investigating',
  'escalated',
  'resolved',
  'closed',
];

const complaintHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: COMPLAINT_STATUSES, required: true },
    note: { type: String, trim: true, default: '' },
    updatedBy: { type: String, trim: true, default: 'admin' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: true }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintNumber: { type: String, required: true, unique: true, index: true },
    customerId: { type: String, trim: true, default: '', index: true },
    customerName: { type: String, required: true, trim: true },
    centerName: { type: String, trim: true, default: '' },
    bookingId: { type: String, trim: true, default: '' },
    category: {
      type: String,
      trim: true,
      default: 'Service Quality',
      maxlength: 60,
    },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, trim: true, default: '', maxlength: 2000 },
    priority: { type: String, enum: COMPLAINT_PRIORITIES, default: 'medium' },
    status: { type: String, enum: COMPLAINT_STATUSES, default: 'open' },
    assignedTo: {
      id: { type: String, trim: true, default: '' },
      name: { type: String, trim: true, default: '' },
    },
    escalationLevel: { type: Number, default: 0, min: 0, max: 3 },
    escalatedTo: { type: String, trim: true, default: '' },
    resolutionNotes: { type: String, trim: true, default: '', maxlength: 1500 },
    resolvedBy: { type: String, trim: true, default: '' },
    resolvedAt: { type: Date, default: null },
    statusHistory: { type: [complaintHistorySchema], default: [] },
  },
  { timestamps: true }
);

const Complaint = mongoose.models.Complaint || mongoose.model('Complaint', complaintSchema);

export default Complaint;
