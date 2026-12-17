import test from 'node:test';
import assert from 'node:assert/strict';
import { createCustomerBookingController } from '../src/controllers/customerBookingController.js';

const mockRes = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(payload) {
    this.body = payload;
    return this;
  },
});

test('customer bookings enforce ownership, valid cancel/reschedule transitions, and slot conflicts', async () => {
  const store = [
    {
      _id: 'b1',
      customerId: 'cust-1',
      centerId: 'c1',
      status: 'confirmed',
      scheduledDate: '2027-01-15',
      timeSlot: '09:00',
      rescheduleCount: 0,
      statusHistory: [],
      async save() {
        return this;
      },
    },
    {
      _id: 'b2',
      customerId: 'cust-1',
      centerId: 'c1',
      status: 'in_progress',
      scheduledDate: '2027-01-15',
      timeSlot: '10:30',
      statusHistory: [],
      async save() {
        return this;
      },
    },
    {
      _id: 'b3',
      customerId: 'cust-2',
      centerId: 'c1',
      status: 'pending',
      scheduledDate: '2027-01-15',
      timeSlot: '12:00',
      statusHistory: [],
      async save() {
        return this;
      },
    },
  ];

  const FakeBooking = {
    find: (filter) => ({
      sort: () => ({
        lean: async () =>
          store.filter((b) => {
            if (b.customerId !== filter.customerId) return false;
            if (filter.status?.$in) return filter.status.$in.includes(b.status);
            if (filter.status) return b.status === filter.status;
            return true;
          }),
      }),
    }),
    findOne: (filter) => {
      if (filter._id?.$ne) {
        return {
          lean: async () =>
            store.find(
              (b) =>
                b._id !== filter._id.$ne &&
                b.centerId === filter.centerId &&
                b.scheduledDate === filter.scheduledDate &&
                b.timeSlot === filter.timeSlot &&
                filter.status.$in.includes(b.status)
            ) || null,
        };
      }
      return Promise.resolve(
        store.find((b) => b._id === filter._id && b.customerId === filter.customerId) || null
      );
    },
  };

  const ctrl = createCustomerBookingController(FakeBooking);

  // List own upcoming bookings
  const listRes = mockRes();
  await ctrl.listOwnBookings({ customerId: 'cust-1', query: { status: 'upcoming' } }, listRes);
  assert.equal(listRes.statusCode, 200);
  assert.equal(listRes.body.bookings.length, 2);

  // Ownership check: cust-2 cannot cancel cust-1's booking
  const unownedRes = mockRes();
  await ctrl.cancelBooking({ customerId: 'cust-2', params: { id: 'b1' }, body: {} }, unownedRes);
  assert.equal(unownedRes.statusCode, 404);

  // Invalid transition: cannot cancel an in_progress booking
  const invalidCancel = mockRes();
  await ctrl.cancelBooking({ customerId: 'cust-1', params: { id: 'b2' }, body: {} }, invalidCancel);
  assert.equal(invalidCancel.statusCode, 409);

  // Reschedule conflict against b2's 10:30 slot
  const conflictRes = mockRes();
  await ctrl.rescheduleBooking(
    {
      customerId: 'cust-1',
      params: { id: 'b1' },
      body: { scheduledDate: '2027-01-15', timeSlot: '10:30' },
    },
    conflictRes
  );
  assert.equal(conflictRes.statusCode, 409);

  // Valid reschedule
  const reschedOk = mockRes();
  await ctrl.rescheduleBooking(
    {
      customerId: 'cust-1',
      params: { id: 'b1' },
      body: { scheduledDate: '2027-01-16', timeSlot: '14:00' },
    },
    reschedOk
  );
  assert.equal(reschedOk.statusCode, 200);
  assert.equal(reschedOk.body.booking.rescheduleCount, 1);

  // Valid cancel
  const cancelOk = mockRes();
  await ctrl.cancelBooking(
    { customerId: 'cust-1', params: { id: 'b1' }, body: { reason: 'Changed plans' } },
    cancelOk
  );
  assert.equal(cancelOk.statusCode, 200);
  assert.equal(cancelOk.body.booking.status, 'cancelled');
});
