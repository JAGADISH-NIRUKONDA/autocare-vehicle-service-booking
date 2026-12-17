import mongoose from 'mongoose';

const addressSchema = new mongoose.Schema(
  {
    street: {
      type: String,
      required: [true, 'Street address is required'],
      trim: true,
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
    },
    state: {
      type: String,
      required: [true, 'State is required'],
      trim: true,
    },
    postalCode: {
      type: String,
      required: [true, 'Postal code is required'],
      trim: true,
    },
    country: {
      type: String,
      trim: true,
      default: 'India',
    },
  },
  { _id: false }
);

const contactSchema = new mongoose.Schema(
  {
    phone: {
      type: String,
      required: [true, 'Contact phone is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Contact email is required'],
      trim: true,
      lowercase: true,
    },
    website: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

const verificationDocumentSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: [true, 'Document type is required'],
      trim: true,
    },
    reference: {
      type: String,
      required: [true, 'Document reference is required'],
      trim: true,
    },
    label: {
      type: String,
      trim: true,
    },
  },
  { _id: false }
);

const serviceCenterSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Owner is required'],
      unique: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Center name is required'],
      trim: true,
      minlength: [2, 'Center name must be at least 2 characters'],
      maxlength: [120, 'Center name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
      default: '',
    },
    address: {
      type: addressSchema,
      required: [true, 'Address is required'],
    },
    contact: {
      type: contactSchema,
      required: [true, 'Contact details are required'],
    },
    verificationDocuments: {
      type: [verificationDocumentSchema],
      validate: {
        validator: (docs) => Array.isArray(docs) && docs.length > 0,
        message: 'At least one verification document reference is required',
      },
    },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  }
);

const ServiceCenter =
  mongoose.models.ServiceCenter ||
  mongoose.model('ServiceCenter', serviceCenterSchema);

export default ServiceCenter;
