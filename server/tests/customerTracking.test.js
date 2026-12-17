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

test('getBookingById scopes tracking data to authenticated customer and returns timeline', async () => {
  const bookings = [
    {
      _id: 'b1',
      customerId: 'cust-1',
      status: 'in_progress',
      assignedMechanic: { id: 'm1', name: 'Ravi Kumar' },
      statusHistory: [
        { status: 'pending', note: 'Submitted', timestamp: '2026-12-17T09:00:00Z' },
        { status: 'confirmed', note: 'Bay 2 ready', timestamp: '2026-12-17T10:00:00Z' },
        { status: 'in_progress', note: 'Inspection started', timestamp: '2026-12-17T11:00:00Z' },
      ],
    },
  ];

  const ctrl = createCustomerBookingController({
    findOne: (filter) => ({
      lean: async () =>
        bookings.find((b) => b._id === filter._id && b.customerId === filter.customerId) || null,
    }),
  });

  const deniedRes = mockRes();
  await ctrl.getBookingById({ customerId: 'cust-2', params: { id: 'b1' } }, deniedRes);
  assert.equal(deniedRes.statusCode, 404);

  const okRes = mockRes();
  await ctrl.getBookingById({ customerId: 'cust-1', params: { id: 'b1' } }, okRes);
  assert.equal(okRes.statusCode, 200);
  assert.equal(okRes.body.booking.assignedMechanic.name, 'Ravi Kumar');
  assert.equal(okRes.body.booking.statusHistory.length, 3);
});
