import mongoose from 'mongoose';

const servicePackageSchema = new mongoose.Schema(
  {
    centerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ServiceCenter',
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    category: { type: String, trim: true, default: 'General Service', maxlength: 60 },
    description: { type: String, trim: true, default: '', maxlength: 600 },
    priceEstimate: { type: Number, required: true, min: 0 },
    durationMinutes: { type: Number, required: true, min: 10 },
    inclusions: { type: [String], default: [] },
    isActive: { type: Boolean, default: true },
    availableSlots: {
      type: [String],
      default: ['09:00', '11:00', '14:00', '16:00'],
    },
  },
  { timestamps: true }
);

const ServicePackage =
  mongoose.models.ServicePackage || mongoose.model('ServicePackage', servicePackageSchema);

export default ServicePackage;
