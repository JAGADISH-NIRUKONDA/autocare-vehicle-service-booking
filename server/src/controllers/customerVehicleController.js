import Vehicle from '../models/Vehicle.js';
import Booking from '../models/Booking.js';

const MAX_YEAR = new Date().getFullYear() + 1;

const validateVehiclePayload = (body, { partial = false } = {}) => {
  const data = {};

  if (!partial || body.make !== undefined) {
    const make = String(body.make || '').trim();
    if (!make) return { error: 'Vehicle make is required.' };
    data.make = make;
  }

  if (!partial || body.model !== undefined) {
    const model = String(body.model || '').trim();
    if (!model) return { error: 'Vehicle model is required.' };
    data.model = model;
  }

  if (!partial || body.year !== undefined) {
    const year = Number(body.year);
    if (!Number.isInteger(year) || year < 1900 || year > MAX_YEAR) {
      return { error: `Vehicle year must be an integer between 1900 and ${MAX_YEAR}.` };
    }
    data.year = year;
  }

  if (!partial || body.registrationNumber !== undefined) {
    const registrationNumber = String(body.registrationNumber || '').trim().toUpperCase();
    if (!registrationNumber) return { error: 'Registration number is required.' };
    data.registrationNumber = registrationNumber;
  }

  if (body.photoUrl !== undefined) {
    data.photoUrl = String(body.photoUrl || '').trim();
  }

  if (body.mileage !== undefined && body.mileage !== '') {
    const mileage = Number(body.mileage);
    if (!Number.isFinite(mileage) || mileage < 0) {
      return { error: 'Mileage must be a non-negative number.' };
    }
    data.mileage = mileage;
  }

  if (body.nextServiceDueDate !== undefined) {
    const due = String(body.nextServiceDueDate || '').trim();
    if (due && !/^\d{4}-\d{2}-\d{2}$/.test(due)) {
      return { error: 'nextServiceDueDate must use YYYY-MM-DD format.' };
    }
    data.nextServiceDueDate = due;
  }

  return { data };
};

export const createVehicleController = (modelOrDeps = Vehicle) => {
  const VehicleModel = modelOrDeps?.VehicleModel || modelOrDeps;
  const BookingModel = modelOrDeps?.BookingModel || Booking;
  return {
  listVehicles: async (req, res) => {
    try {
      const vehicles = await VehicleModel.find({ ownerId: req.customerId })
        .sort({ createdAt: -1 })
        .lean();
      return res.status(200).json({ vehicles });
    } catch (error) {
      return res.status(500).json({ message: 'Failed to load vehicles.', error: error.message });
    }
  },

  createVehicle: async (req, res) => {
    try {
      const { error, data } = validateVehiclePayload(req.body || {}, { partial: false });
      if (error) {
        return res.status(400).json({ message: error });
      }

      const vehicle = await VehicleModel.create({
        ...data,
        ownerId: req.customerId,
      });

      return res.status(201).json({ vehicle });
    } catch (error) {
      if (error?.code === 11000) {
        return res.status(409).json({ message: 'A vehicle with this registration number already exists.' });
      }
      return res.status(500).json({ message: 'Failed to create vehicle.', error: error.message });
    }
  },

  updateVehicle: async (req, res) => {
    try {
      const { id } = req.params;
      const { error, data } = validateVehiclePayload(req.body || {}, { partial: true });
      if (error) {
        return res.status(400).json({ message: error });
      }

      if (Object.keys(data).length === 0) {
        return res.status(400).json({ message: 'No valid fields provided for update.' });
      }

      const vehicle = await VehicleModel.findOneAndUpdate(
        { _id: id, ownerId: req.customerId },
        { $set: data },
        { new: true, runValidators: true }
      );

      if (!vehicle) {
        return res.status(404).json({ message: 'Vehicle not found.' });
      }

      return res.status(200).json({ vehicle });
    } catch (error) {
      if (error?.code === 11000) {
        return res.status(409).json({ message: 'A vehicle with this registration number already exists.' });
      }
      if (error?.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid vehicle ID.' });
      }
      return res.status(500).json({ message: 'Failed to update vehicle.', error: error.message });
    }
  },

  deleteVehicle: async (req, res) => {
    try {
      const { id } = req.params;
      const vehicle = await VehicleModel.findOneAndDelete({
        _id: id,
        ownerId: req.customerId,
      });

      if (!vehicle) {
        return res.status(404).json({ message: 'Vehicle not found.' });
      }

      return res.status(200).json({ message: 'Vehicle removed.', id });
    } catch (error) {
      if (error?.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid vehicle ID.' });
      }
      return res.status(500).json({ message: 'Failed to remove vehicle.', error: error.message });
    }
  },

  getVehicleReminders: async (req, res) => {
    try {
      const vehicles = await VehicleModel.find({ ownerId: req.customerId }).lean();
      const todayMs = new Date(new Date().toISOString().slice(0, 10)).getTime();

      const reminders = vehicles
        .filter((v) => Boolean(v.nextServiceDueDate))
        .map((v) => {
          const dueMs = new Date(v.nextServiceDueDate).getTime();
          const daysRemaining = Math.round((dueMs - todayMs) / 86400000);
          const urgency =
            daysRemaining < 0 ? 'overdue' : daysRemaining <= 14 ? 'due_soon' : 'upcoming';
          return {
            vehicleId: String(v._id),
            vehicleLabel: `${v.year} ${v.make} ${v.model}`,
            registrationNumber: v.registrationNumber,
            mileage: Number(v.mileage || 0),
            nextServiceDueDate: v.nextServiceDueDate,
            daysRemaining,
            urgency,
          };
        })
        .sort((a, b) => a.daysRemaining - b.daysRemaining);

      return res.status(200).json({ reminders });
    } catch (error) {
      return res.status(500).json({
        message: 'Failed to load maintenance reminders.',
        error: error.message,
      });
    }
  },

  getVehicleServiceHistory: async (req, res) => {
    try {
      const { id } = req.params;
      const vehicle = await VehicleModel.findOne({ _id: id, ownerId: req.customerId }).lean();
      if (!vehicle) {
        return res.status(404).json({ message: 'Vehicle not found.' });
      }

      const query = BookingModel.find({ vehicleId: id, customerId: req.customerId });
      const populated =
        typeof query.populate === 'function' ? query.populate('centerId', 'name address') : query;
      const bookings = await populated.sort({ scheduledDate: -1 }).lean();

      const completedVisits = bookings.filter((b) => b.status === 'completed').length;
      const totalSpent = bookings
        .filter((b) => b.status !== 'cancelled')
        .reduce((sum, b) => sum + Number(b.priceEstimate || 0), 0);

      return res.status(200).json({
        vehicle,
        summary: {
          totalVisits: bookings.length,
          completedVisits,
          totalSpent: Math.round(totalSpent * 100) / 100,
        },
        bookings,
      });
    } catch (error) {
      if (error?.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid vehicle ID.' });
      }
      return res.status(500).json({
        message: 'Failed to load vehicle service history.',
        error: error.message,
      });
    }
  },
  };
};

const defaultController = createVehicleController();
export const {
  listVehicles,
  createVehicle,
  updateVehicle,
  deleteVehicle,
  getVehicleReminders,
  getVehicleServiceHistory,
} = defaultController;
