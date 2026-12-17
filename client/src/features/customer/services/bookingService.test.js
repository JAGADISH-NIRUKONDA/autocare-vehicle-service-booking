import test from 'node:test';
import assert from 'node:assert/strict';
import { createBooking } from './bookingService.js';

test('createBooking posts with credentials and surfaces 409 slot conflicts', async (t) => {
  let callCount = 0;
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    callCount += 1;
    assert.equal(url, '/api/bookings');
    assert.equal(opts.method, 'POST');
    assert.equal(opts.credentials, 'include');

    if (callCount === 1) {
      return Response.json(
        { message: 'This time slot is already booked. Please choose another time slot.' },
        { status: 409 }
      );
    }
    return Response.json({ booking: { _id: 'b1', status: 'pending' } }, { status: 201 });
  });

  await assert.rejects(
    createBooking({ vehicleId: 'v1', centerId: 'c1', scheduledDate: '2027-01-15', timeSlot: '09:00' }),
    (err) => err.status === 409 && /already booked/i.test(err.message)
  );

  const created = await createBooking({
    vehicleId: 'v1',
    centerId: 'c1',
    scheduledDate: '2027-01-15',
    timeSlot: '10:30',
  });
  assert.equal(created._id, 'b1');
  assert.equal(created.status, 'pending');
});
