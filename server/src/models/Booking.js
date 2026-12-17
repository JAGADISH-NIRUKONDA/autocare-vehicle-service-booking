import mongoose from 'mongoose';

export const BOOKING_STATUSES = ['pending', 'confirmed', 'in_progress', 'completed', 'cancelled'];
export const ACTIVE_SLOT_STATUSES = ['pending', 'confirmed', 'in_progress'];

const statusEventSchema = new mongoose.Schema(
  {
    status: { type: String, enum: BOOKING_STATUSES, required: true },
    note: { type: String, trim: true, default: '' },
    updatedBy: { type: String, trim: true, default: 'system' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: true }
);

const bookingSchema = new mongoose.Schema(
  {
    customerId: { type: String, required: true, index: true },
    vehicleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
    },
    centerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ServiceCenter',
      required: true,
      index: true,
    },
    packageId: { type: String, trim: true, default: '' },
    serviceName: { type: String, required: true, trim: true, maxlength: 120 },
    priceEstimate: { type: Number, min: 0, default: 0 },
    promoCode: { type: String, trim: true, uppercase: true, default: '' },
    discountAmount: { type: Number, min: 0, default: 0 },
    scheduledDate: { type: String, required: true, trim: true },
    timeSlot: { type: String, required: true, trim: true },
    serviceMode: {
      type: String,
      enum: ['drop_off', 'pickup_dropoff'],
      default: 'drop_off',
    },
    pickupAddress: {
      label: { type: String, trim: true, default: '' },
      line1: { type: String, trim: true, default: '' },
      city: { type: String, trim: true, default: '' },
      state: { type: String, trim: true, default: '' },
      postalCode: { type: String, trim: true, default: '' },
    },
    notes: { type: String, trim: true, default: '', maxlength: 400 },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'pending',
    },
    paymentState: {
      type: String,
      enum: ['unpaid', 'paid', 'refunded'],
      default: 'unpaid',
    },
    paymentReference: { type: String, trim: true, default: '' },
    assignedMechanic: {
      id: { type: String, trim: true, default: '' },
      name: { type: String, trim: true, default: '' },
    },
    statusHistory: { type: [statusEventSchema], default: [] },
    rescheduleCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

bookingSchema.index(
  { centerId: 1, scheduledDate: 1, timeSlot: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ACTIVE_SLOT_STATUSES } },
  }
);

const Booking = mongoose.models.Booking || mongoose.model('Booking', bookingSchema);

export default Booking;
