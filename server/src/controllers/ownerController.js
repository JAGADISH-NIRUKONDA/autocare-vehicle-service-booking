import mongoose from 'mongoose';
import ServiceCenter from '../models/ServiceCenter.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateOnboardingPayload = (body) => {
  const errors = [];

  if (!body || typeof body !== 'object') {
    return ['Request body must be a JSON object'];
  }

  if (typeof body.name !== 'string' || body.name.trim().length < 2) {
    errors.push('Center name is required and must be at least 2 characters');
  }

  if (body.description !== undefined && typeof body.description !== 'string') {
    errors.push('Description must be a string');
  }

  const { address, contact, verificationDocuments } = body;

  if (!address || typeof address !== 'object') {
    errors.push('Address is required');
  } else {
    for (const field of ['street', 'city', 'state', 'postalCode']) {
      if (typeof address[field] !== 'string' || !address[field].trim()) {
        errors.push(`Address ${field} is required`);
      }
    }
  }

  if (!contact || typeof contact !== 'object') {
    errors.push('Contact details are required');
  } else {
    if (typeof contact.phone !== 'string' || !contact.phone.trim()) {
      errors.push('Contact phone is required');
    }
    if (
      typeof contact.email !== 'string' ||
      !EMAIL_REGEX.test(contact.email.trim())
    ) {
      errors.push('A valid contact email is required');
    }
  }

  if (
    !Array.isArray(verificationDocuments) ||
    verificationDocuments.length === 0
  ) {
    errors.push('At least one verification document reference is required');
  } else {
    verificationDocuments.forEach((doc, idx) => {
      if (!doc || typeof doc !== 'object') {
        errors.push(`Verification document at index ${idx} must be an object`);
        return;
      }
      if (typeof doc.type !== 'string' || !doc.type.trim()) {
        errors.push(`Verification document at index ${idx} requires a type`);
      }
      if (typeof doc.reference !== 'string' || !doc.reference.trim()) {
        errors.push(
          `Verification document at index ${idx} requires a reference`
        );
      }
    });
  }

  return errors;
};

/**
 * POST /api/owner/onboarding
 * Creates a service center profile for the authenticated owner with pending approval status.
 */
export const onboardOwnerCenter = async (req, res) => {
  try {
    const ownerId = req.user?.id;
    if (!ownerId || !mongoose.Types.ObjectId.isValid(ownerId)) {
      return res.status(401).json({ message: 'Invalid authenticated owner' });
    }

    const validationErrors = validateOnboardingPayload(req.body);
    if (validationErrors.length > 0) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: validationErrors,
      });
    }

    const existingCenter = await ServiceCenter.findOne({ owner: ownerId });
    if (existingCenter) {
      return res.status(409).json({
        message: 'Owner has already onboarded a service center',
      });
    }

    const { name, description, address, contact, verificationDocuments } =
      req.body;

    const center = await ServiceCenter.create({
      owner: ownerId,
      name: name.trim(),
      description: description ? description.trim() : '',
      address: {
        street: address.street.trim(),
        city: address.city.trim(),
        state: address.state.trim(),
        postalCode: address.postalCode.trim(),
        country: address.country ? String(address.country).trim() : 'India',
      },
      contact: {
        phone: contact.phone.trim(),
        email: contact.email.trim().toLowerCase(),
        website: contact.website ? String(contact.website).trim() : undefined,
      },
      verificationDocuments: verificationDocuments.map((doc) => ({
        type: doc.type.trim(),
        reference: doc.reference.trim(),
        label: doc.label ? String(doc.label).trim() : undefined,
      })),
      // Owners cannot self-approve; always default to pending.
      approvalStatus: 'pending',
    });

    return res.status(201).json({
      message: 'Service center onboarding submitted',
      center,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const errors = Object.values(error.errors).map((err) => err.message);
      return res.status(400).json({
        message: 'Validation failed',
        errors,
      });
    }

    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Owner has already onboarded a service center',
      });
    }

    return res.status(500).json({
      message: 'Failed to onboard service center',
    });
  }
};

/**
 * GET /api/owner/center
 * Returns the service center profile owned by the authenticated owner.
 */
export const getOwnerCenter = async (req, res) => {
  try {
    const ownerId = req.user?.id;
    if (!ownerId || !mongoose.Types.ObjectId.isValid(ownerId)) {
      return res.status(401).json({ message: 'Invalid authenticated owner' });
    }

    const center = await ServiceCenter.findOne({ owner: ownerId });
    if (!center) {
      return res.status(404).json({
        message: 'Service center not found for this owner',
      });
    }

    return res.status(200).json({ center });
  } catch {
    return res.status(500).json({
      message: 'Failed to fetch service center profile',
    });
  }
};
