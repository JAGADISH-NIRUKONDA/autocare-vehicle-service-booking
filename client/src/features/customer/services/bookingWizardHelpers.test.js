import test from 'node:test';
import assert from 'node:assert/strict';
import { validateBookingStep } from './bookingWizardHelpers.js';

test('validateBookingStep validates each wizard step and blocks past dates', () => {
  assert.ok(validateBookingStep(0, {}).vehicleId);
  assert.deepEqual(validateBookingStep(0, { vehicleId: 'v1' }), {});

  assert.ok(validateBookingStep(1, {}).centerId);
  assert.ok(validateBookingStep(1, { centerId: 'c1' }).packageId);
  assert.deepEqual(validateBookingStep(1, { centerId: 'c1', packageId: 'p1' }), {});

  const pastDateErrors = validateBookingStep(
    2,
    { scheduledDate: '2026-01-01', timeSlot: '09:00' },
    '2026-12-17'
  );
  assert.ok(pastDateErrors.scheduledDate);

  const missingSlotErrors = validateBookingStep(
    2,
    { scheduledDate: '2026-12-20', timeSlot: '' },
    '2026-12-17'
  );
  assert.ok(missingSlotErrors.timeSlot);

  const missingPickup = validateBookingStep(
    2,
    { scheduledDate: '2026-12-20', timeSlot: '10:30', serviceMode: 'pickup_dropoff', pickupAddress: {} },
    '2026-12-17'
  );
  assert.ok(missingPickup.pickupAddress);

  const validAll = validateBookingStep(
    3,
    {
      vehicleId: 'v1',
      centerId: 'c1',
      packageId: 'p1',
      scheduledDate: '2026-12-20',
      timeSlot: '10:30',
      serviceMode: 'pickup_dropoff',
      pickupAddress: { line1: '12 Main St', city: 'Austin' },
      notes: 'Check tire pressure',
    },
    '2026-12-17'
  );
  assert.deepEqual(validAll, {});
});
