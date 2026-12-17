import Booking, { ACTIVE_SLOT_STATUSES } from '../models/Booking.js';
import Vehicle from '../models/Vehicle.js';
import ServiceCenter from '../models/ServiceCenter.js';
import ServicePackage from '../models/ServicePackage.js';
import Campaign from '../modules/admin/customer-experience/models/Campaign.js';
import { computePromoDiscount, isOfferActive } from './customerOfferController.js';

const getTodayIso = () => new Date().toISOString().slice(0, 10);

export const createBookingController = ({
  BookingModel = Booking,
  VehicleModel = Vehicle,
  CenterModel = ServiceCenter,
  PackageModel = ServicePackage,
  CampaignModel = Campaign,
} = {}) => ({
  createBooking: async (req, res) => {
    try {
      const body = req.body || {};
      const {
        vehicleId,
        centerId,
        packageId = '',
        scheduledDate,
        timeSlot,
        serviceMode = 'drop_off',
        pickupAddress = null,
        notes = '',
      } = body;

      if (!vehicleId || !centerId || !scheduledDate || !timeSlot) {
        return res.status(400).json({
          message: 'vehicleId, centerId, scheduledDate, and timeSlot are required.',
        });
      }

      if (serviceMode !== 'drop_off' && serviceMode !== 'pickup_dropoff') {
        return res.status(400).json({ message: "serviceMode must be 'drop_off' or 'pickup_dropoff'." });
      }

      let sanitizedPickup = { label: '', line1: '', city: '', state: '', postalCode: '' };
      if (serviceMode === 'pickup_dropoff') {
        const line1 = String(pickupAddress?.line1 || '').trim();
        const city = String(pickupAddress?.city || '').trim();
        if (!line1 || !city) {
          return res.status(400).json({
            message: 'pickupAddress with line1 and city is required for pickup_dropoff mode.',
          });
        }
        sanitizedPickup = {
          label: String(pickupAddress?.label || 'Pickup').trim(),
          line1,
          city,
          state: String(pickupAddress?.state || '').trim(),
          postalCode: String(pickupAddress?.postalCode || '').trim(),
        };
      }

      const dateStr = String(scheduledDate).trim();
      const slotStr = String(timeSlot).trim();
      if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || dateStr < getTodayIso()) {
        return res.status(400).json({ message: 'scheduledDate must be today or a future YYYY-MM-DD date.' });
      }

      // 1. Verify vehicle ownership
      const vehicle = await VehicleModel.findOne({ _id: vehicleId, ownerId: req.customerId }).lean();
      if (!vehicle) {
        return res.status(403).json({
          message: 'Vehicle not found or not owned by the authenticated customer.',
        });
      }

      // 2. Verify service center is approved and available
      const center = await CenterModel.findOne({
        _id: centerId,
        approvalStatus: 'approved',
      }).lean();
      if (!center || center.isAvailable === false) {
        return res.status(400).json({
          message: 'Selected service center is not approved or unavailable for bookings.',
        });
      }

      // 3. Verify package & slot eligibility on server
      let serviceName = String(body.serviceName || 'Standard Inspection & Wash').trim();
      let priceEstimate = Number(body.priceEstimate || 45);

      if (packageId && packageId !== 'standard') {
        const pkg = await PackageModel.findOne({
          _id: packageId,
          centerId: center._id,
          isActive: { $ne: false },
        }).lean();

        if (!pkg) {
          return res.status(400).json({
            message: 'Selected service package is unavailable at this center.',
          });
        }

        if (Array.isArray(pkg.availableSlots) && pkg.availableSlots.length > 0 && !pkg.availableSlots.includes(slotStr)) {
          return res.status(400).json({
            message: 'Selected time slot is not offered for this service package.',
          });
        }

        serviceName = pkg.name;
        priceEstimate = pkg.priceEstimate;
      }

      // 4. Authoritative slot conflict check
      const existingSlot = await BookingModel.findOne({
        centerId: center._id,
        scheduledDate: dateStr,
        timeSlot: slotStr,
        status: { $in: ACTIVE_SLOT_STATUSES },
      }).lean();

      if (existingSlot) {
        return res.status(409).json({
          message: 'This time slot is already booked. Please choose another time slot.',
        });
      }

      // 5. Optional authoritative promo discount calculation
      const requestedPromo = String(body.promoCode || '').trim().toUpperCase();
      let appliedPromo = '';
      let discountAmount = 0;
      if (requestedPromo && typeof CampaignModel?.findOne === 'function') {
        const campaign = await CampaignModel.findOne({ promoCode: requestedPromo, status: 'active' }).lean();
        if (isOfferActive(campaign)) {
          appliedPromo = campaign.promoCode;
          discountAmount = computePromoDiscount(campaign, priceEstimate);
        }
      }
      const finalPrice = Math.max(0, Math.round((priceEstimate - discountAmount) * 100) / 100);

      const booking = await BookingModel.create({
        customerId: req.customerId,
        vehicleId: vehicle._id,
        centerId: center._id,
        packageId: String(packageId),
        serviceName,
        priceEstimate: finalPrice,
        promoCode: appliedPromo,
        discountAmount,
        scheduledDate: dateStr,
        timeSlot: slotStr,
        serviceMode,
        pickupAddress: sanitizedPickup,
        notes: String(notes || '').trim().slice(0, 400),
        status: 'pending',
        paymentState: 'unpaid',
        statusHistory: [
          {
            status: 'pending',
            note: 'Booking submitted by customer.',
            updatedBy: 'customer',
          },
        ],
      });

      return res.status(201).json({ booking });
    } catch (error) {
      if (error?.code === 11000) {
        return res.status(409).json({
          message: 'This time slot is already booked. Please choose another time slot.',
        });
      }
      if (error?.name === 'CastError') {
        return res.status(400).json({ message: 'Invalid vehicle, center, or package ID.' });
      }
      return res.status(500).json({
        message: 'Failed to create booking.',
        error: error.message,
      });
    }
  },
});

const defaultController = createBookingController();
export const { createBooking } = defaultController;
