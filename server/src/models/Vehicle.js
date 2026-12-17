import mongoose from 'mongoose';

const maxModelYear = new Date().getFullYear() + 1;

const vehicleSchema = new mongoose.Schema(
  {
    ownerId: { type: String, required: true, index: true },
    make: { type: String, required: true, trim: true, maxlength: 60 },
    model: { type: String, required: true, trim: true, maxlength: 60 },
    year: { type: Number, required: true, min: 1900, max: maxModelYear },
    registrationNumber: { type: String, required: true, trim: true, uppercase: true, maxlength: 24 },
    photoUrl: { type: String, trim: true, default: '', maxlength: 500 },
    mileage: { type: Number, min: 0, default: 0 },
    nextServiceDueDate: { type: String, trim: true, default: '' },
  },
  { timestamps: true }
);

vehicleSchema.index({ ownerId: 1, registrationNumber: 1 }, { unique: true });

const Vehicle = mongoose.models.Vehicle || mongoose.model('Vehicle', vehicleSchema);

export default Vehicle;
