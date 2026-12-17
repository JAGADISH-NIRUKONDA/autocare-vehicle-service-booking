import CustomerProfile from '../models/CustomerProfile.js';

const DEFAULT_PREFERENCES = {
  emailNotifications: true,
  smsNotifications: false,
  bookingReminders: true,
};

const sanitizeAddresses = (addresses) => {
  if (!Array.isArray(addresses)) {
    return { error: 'addresses must be an array.' };
  }

  const sanitized = [];
  for (const addr of addresses) {
    if (!addr || typeof addr !== 'object') {
      return { error: 'Each address must be an object.' };
    }
    const label = String(addr.label || '').trim();
    const line1 = String(addr.line1 || '').trim();
    const city = String(addr.city || '').trim();
    const postalCode = String(addr.postalCode || '').trim();

    if (!label || !line1 || !city || !postalCode) {
      return { error: 'Address requires label, line1, city, and postalCode.' };
    }

    sanitized.push({
      label,
      line1,
      line2: String(addr.line2 || '').trim(),
      city,
      state: String(addr.state || '').trim(),
      postalCode,
      isDefault: Boolean(addr.isDefault),
    });
  }

  return { value: sanitized };
};

const sanitizePaymentMethods = (methods) => {
  if (!Array.isArray(methods)) {
    return { error: 'savedPaymentMethods must be an array.' };
  }
  const sanitized = [];
  for (const m of methods) {
    if (!m || typeof m !== 'object') {
      return { error: 'Each payment method must be an object.' };
    }
    const type = String(m.type || '').trim().toLowerCase();
    const label = String(m.label || '').trim();
    const last4OrHandle = String(m.last4OrHandle || '').trim();
    if (!['card', 'upi', 'wallet'].includes(type)) {
      return { error: "Payment method type must be 'card', 'upi', or 'wallet'." };
    }
    if (!label || !last4OrHandle) {
      return { error: 'Payment method requires label and last4OrHandle.' };
    }
    sanitized.push({
      type,
      label,
      last4OrHandle,
      isDefault: Boolean(m.isDefault),
    });
  }
  return { value: sanitized };
};

export const createProfileController = (ProfileModel = CustomerProfile) => ({
  getProfile: async (req, res) => {
    try {
      const profile = await ProfileModel.findOne({ userId: req.customerId }).lean();
      if (!profile) {
        return res.status(200).json({
          profile: {
            userId: req.customerId,
            fullName: '',
            email: '',
            phone: '',
            contactPreferences: { ...DEFAULT_PREFERENCES },
            addresses: [],
            savedPaymentMethods: [],
          },
        });
      }
      return res.status(200).json({ profile });
    } catch (error) {
      return res.status(500).json({ message: 'Failed to load profile.', error: error.message });
    }
  },

  updateProfile: async (req, res) => {
    try {
      const body = req.body || {};
      const updates = {};

      if (body.fullName !== undefined) updates.fullName = String(body.fullName).trim();
      if (body.email !== undefined) {
        const email = String(body.email).trim().toLowerCase();
        if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          return res.status(400).json({ message: 'Invalid email format.' });
        }
        updates.email = email;
      }
      if (body.phone !== undefined) updates.phone = String(body.phone).trim();

      if (body.contactPreferences !== undefined) {
        if (!body.contactPreferences || typeof body.contactPreferences !== 'object') {
          return res.status(400).json({ message: 'contactPreferences must be an object.' });
        }
        updates.contactPreferences = {
          emailNotifications: Boolean(body.contactPreferences.emailNotifications),
          smsNotifications: Boolean(body.contactPreferences.smsNotifications),
          bookingReminders: Boolean(body.contactPreferences.bookingReminders),
        };
      }

      if (body.addresses !== undefined) {
        const result = sanitizeAddresses(body.addresses);
        if (result.error) {
          return res.status(400).json({ message: result.error });
        }
        updates.addresses = result.value;
      }

      if (body.savedPaymentMethods !== undefined) {
        const result = sanitizePaymentMethods(body.savedPaymentMethods);
        if (result.error) {
          return res.status(400).json({ message: result.error });
        }
        updates.savedPaymentMethods = result.value;
      }

      const profile = await ProfileModel.findOneAndUpdate(
        { userId: req.customerId },
        { $set: updates, $setOnInsert: { userId: req.customerId } },
        { new: true, upsert: true, runValidators: true }
      );

      return res.status(200).json({ profile });
    } catch (error) {
      return res.status(500).json({ message: 'Failed to update profile.', error: error.message });
    }
  },
});

const defaultController = createProfileController();
export const { getProfile, updateProfile } = defaultController;
