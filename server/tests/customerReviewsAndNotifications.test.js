import test from 'node:test';
import assert from 'node:assert/strict';
import { createCustomerReviewController } from '../src/controllers/customerReviewController.js';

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

test('reviews enforce ownership, completed-only eligibility, duplicate check, and notifications derive from booking history', async () => {
  const bookings = [
    {
      _id: 'b1',
      customerId: 'cust-1',
      centerId: 'c1',
      serviceName: 'Full Detailing',
      status: 'completed',
      scheduledDate: '2026-12-16',
      timeSlot: '10:00',
      statusHistory: [
        { status: 'pending', note: 'Submitted', timestamp: '2026-12-16T08:00:00Z' },
        { status: 'completed', note: 'Ready for pickup', timestamp: '2026-12-16T12:00:00Z' },
      ],
    },
    {
      _id: 'b2',
      customerId: 'cust-1',
      centerId: 'c1',
      serviceName: 'Express Wash',
      status: 'confirmed',
      scheduledDate: '2026-12-18',
      timeSlot: '09:00',
      statusHistory: [{ status: 'confirmed', note: 'Confirmed', timestamp: '2026-12-17T09:00:00Z' }],
    },
  ];
  const reviews = [];

  const ctrl = createCustomerReviewController({
    BookingModel: {
      findOne: (f) => ({
        lean: async () =>
          bookings.find((b) => b._id === f._id && b.customerId === f.customerId) || null,
      }),
      find: (f) => ({
        sort: () => ({
          lean: async () => bookings.filter((b) => b.customerId === f.customerId),
        }),
      }),
    },
    ReviewModel: {
      findOne: (f) => ({
        lean: async () => reviews.find((r) => r.bookingId === f.bookingId) || null,
      }),
      find: (f) => ({
        sort: () => ({
          lean: async () => reviews.filter((r) => r.customerId === f.customerId),
        }),
      }),
      create: async (doc) => {
        const created = { _id: `r${reviews.length + 1}`, ...doc };
        reviews.push(created);
        return created;
      },
    },
  });

  // 1. Unowned booking -> 404
  const unowned = mockRes();
  await ctrl.createReview({ customerId: 'cust-2', body: { bookingId: 'b1', rating: 5 } }, unowned);
  assert.equal(unowned.statusCode, 404);

  // 2. Incomplete booking -> 409
  const incomplete = mockRes();
  await ctrl.createReview({ customerId: 'cust-1', body: { bookingId: 'b2', rating: 5 } }, incomplete);
  assert.equal(incomplete.statusCode, 409);

  // 3. Valid completed review -> 201
  const created = mockRes();
  await ctrl.createReview(
    { customerId: 'cust-1', body: { bookingId: 'b1', rating: 5, comment: 'Spotless!' } },
    created
  );
  assert.equal(created.statusCode, 201);
  assert.equal(created.body.review.rating, 5);

  // 4. Duplicate review -> 409
  const dup = mockRes();
  await ctrl.createReview({ customerId: 'cust-1', body: { bookingId: 'b1', rating: 4 } }, dup);
  assert.equal(dup.statusCode, 409);

  // 5. Notifications sorted newest first
  const notifRes = mockRes();
  await ctrl.listNotifications({ customerId: 'cust-1' }, notifRes);
  assert.equal(notifRes.statusCode, 200);
  assert.equal(notifRes.body.notifications.length, 3);
  assert.equal(notifRes.body.notifications[0].status, 'confirmed');
});
