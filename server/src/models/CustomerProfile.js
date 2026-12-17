import mongoose from 'mongoose';

const savedAddressSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 40 },
    line1: { type: String, required: true, trim: true, maxlength: 160 },
    line2: { type: String, trim: true, default: '', maxlength: 160 },
    city: { type: String, required: true, trim: true, maxlength: 80 },
    state: { type: String, trim: true, default: '', maxlength: 80 },
    postalCode: { type: String, required: true, trim: true, maxlength: 20 },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const savedPaymentMethodSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['card', 'upi', 'wallet'], required: true },
    label: { type: String, required: true, trim: true, maxlength: 60 },
    last4OrHandle: { type: String, required: true, trim: true, maxlength: 60 },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const customerProfileSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, trim: true, default: '', maxlength: 120 },
    email: { type: String, trim: true, lowercase: true, default: '', maxlength: 160 },
    phone: { type: String, trim: true, default: '', maxlength: 30 },
    contactPreferences: {
      emailNotifications: { type: Boolean, default: true },
      smsNotifications: { type: Boolean, default: false },
      bookingReminders: { type: Boolean, default: true },
    },
    addresses: { type: [savedAddressSchema], default: [] },
    savedPaymentMethods: { type: [savedPaymentMethodSchema], default: [] },
    favoriteCenterIds: { type: [String], default: [] },
  },
  { timestamps: true }
);

const CustomerProfile =
  mongoose.models.CustomerProfile || mongoose.model('CustomerProfile', customerProfileSchema);

export default CustomerProfile;
