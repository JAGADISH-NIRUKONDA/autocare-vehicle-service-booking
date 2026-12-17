export const BOOKING_STEPS = [
  { id: 'vehicle', label: 'Vehicle' },
  { id: 'service', label: 'Center & Service' },
  { id: 'schedule', label: 'Date & Slot' },
  { id: 'review', label: 'Review' },
];

export const DEFAULT_TIME_SLOTS = ['09:00', '10:30', '12:00', '14:00', '15:30', '17:00'];

export function getTodayIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function validateBookingStep(stepIndex, draft, today = getTodayIsoDate()) {
  const errors = {};

  if (stepIndex === 0) {
    if (!draft.vehicleId) {
      errors.vehicleId = 'Please select a vehicle from your garage.';
    }
  }

  if (stepIndex === 1) {
    if (!draft.centerId) {
      errors.centerId = 'Please choose an approved service center.';
    }
    if (!draft.serviceName && !draft.packageId) {
      errors.packageId = 'Please select a service package or standard service.';
    }
  }

  if (stepIndex === 2) {
    if (!draft.scheduledDate) {
      errors.scheduledDate = 'Please select an appointment date.';
    } else if (draft.scheduledDate < today) {
      errors.scheduledDate = 'Appointment date cannot be in the past.';
    }

    if (!draft.timeSlot) {
      errors.timeSlot = 'Please pick an available time slot.';
    }

    if (draft.serviceMode === 'pickup_dropoff') {
      if (!String(draft.pickupAddress?.line1 || '').trim() || !String(draft.pickupAddress?.city || '').trim()) {
        errors.pickupAddress = 'Please choose or enter a pickup street address and city.';
      }
    }

    if (draft.notes && String(draft.notes).length > 400) {
      errors.notes = 'Notes cannot exceed 400 characters.';
    }
  }

  if (stepIndex === 3) {
    return {
      ...validateBookingStep(0, draft, today),
      ...validateBookingStep(1, draft, today),
      ...validateBookingStep(2, draft, today),
    };
  }

  return errors;
}
