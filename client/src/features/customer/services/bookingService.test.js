import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createBooking,
  listBookings,
  cancelBooking,
  rescheduleBooking,
  canCancelBooking,
  canRescheduleBooking,
  filterBookings,
} from './bookingService.js';

test('booking permission helpers and filterBookings reflect lifecycle policy and search filters', () => {
  assert.equal(canCancelBooking('pending'), true);
  assert.equal(canCancelBooking('confirmed'), true);
  assert.equal(canCancelBooking('in_progress'), false);
  assert.equal(canRescheduleBooking('completed'), false);

  const sample = [
    {
      _id: 'b1',
      serviceName: 'Ceramic Wash',
      vehicleId: { _id: 'v1', make: 'Toyota', model: 'Camry', registrationNumber: 'TX1' },
      centerId: { name: 'Apex Care' },
    },
    {
      _id: 'b2',
      serviceName: 'Oil Change',
      vehicleId: { _id: 'v2', make: 'Honda', model: 'Civic', registrationNumber: 'TX2' },
      centerId: { name: 'Metro Auto' },
    },
  ];
  assert.equal(filterBookings(sample, { search: 'apex' }).length, 1);
  assert.equal(filterBookings(sample, { vehicleId: 'v2' })[0]._id, 'b2');
});

test('bookingService handles create, list, reschedule, and cancel with credentials', async (t) => {
  let step = 0;
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    step += 1;
    assert.equal(opts.credentials, 'include');
    if (step === 1) {
      return Response.json({ message: 'Slot conflict' }, { status: 409 });
    }
    if (url === '/api/bookings') {
      return Response.json({ booking: { _id: 'b1', status: 'pending' } }, { status: 201 });
    }
    if (url.startsWith('/api/customer/bookings?status=upcoming')) {
      return Response.json({ bookings: [{ _id: 'b1', status: 'pending' }] });
    }
    if (url.endsWith('/reschedule')) {
      return Response.json({ booking: { _id: 'b1', scheduledDate: '2027-01-20', timeSlot: '14:00' } });
    }
    if (url.endsWith('/cancel')) {
      return Response.json({ booking: { _id: 'b1', status: 'cancelled' } });
    }
    return Response.json({});
  });

  await assert.rejects(
    createBooking({ vehicleId: 'v1', centerId: 'c1', scheduledDate: '2027-01-15', timeSlot: '09:00' }),
    (err) => err.status === 409
  );

  const created = await createBooking({
    vehicleId: 'v1',
    centerId: 'c1',
    scheduledDate: '2027-01-15',
    timeSlot: '10:30',
  });
  assert.equal(created._id, 'b1');

  const upcoming = await listBookings('upcoming');
  assert.equal(upcoming.length, 1);

  const rescheduled = await rescheduleBooking('b1', {
    scheduledDate: '2027-01-20',
    timeSlot: '14:00',
  });
  assert.equal(rescheduled.timeSlot, '14:00');

  const cancelled = await cancelBooking('b1', 'Schedule changed');
  assert.equal(cancelled.status, 'cancelled');
});
