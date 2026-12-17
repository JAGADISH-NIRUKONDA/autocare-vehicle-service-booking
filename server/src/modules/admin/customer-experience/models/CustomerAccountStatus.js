import mongoose from 'mongoose';

const statusHistorySchema = new mongoose.Schema(
  {
    status: { type: String, enum: ['active', 'inactive'], required: true },
    reason: { type: String, trim: true, default: '' },
    updatedBy: { type: String, trim: true, default: 'admin' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: true }
);

const customerAccountStatusSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
    reason: { type: String, trim: true, default: '' },
    updatedBy: { type: String, trim: true, default: 'admin' },
    history: { type: [statusHistorySchema], default: [] },
  },
  { timestamps: true }
);

const CustomerAccountStatus =
  mongoose.models.CustomerAccountStatus ||
  mongoose.model('CustomerAccountStatus', customerAccountStatusSchema);

export default CustomerAccountStatus;
