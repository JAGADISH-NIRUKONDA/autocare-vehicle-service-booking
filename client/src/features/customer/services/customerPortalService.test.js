import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getCustomerProfile,
  updateCustomerProfile,
  listReviews,
  submitReview,
  listNotifications,
  computeCustomerOverviewStats,
} from './customerPortalService.js';

test('customerPortalService calls profile, reviews, and notifications endpoints with credentials', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    assert.equal(opts.credentials, 'include');
    if (url === '/api/customer/profile' && (!opts.method || opts.method === 'GET')) {
      return Response.json({ profile: { fullName: 'Asha' } });
    }
    if (url === '/api/customer/profile' && opts.method === 'PATCH') {
      return Response.json({ profile: JSON.parse(opts.body) });
    }
    if (url === '/api/customer/reviews' && (!opts.method || opts.method === 'GET')) {
      return Response.json({ reviews: [{ _id: 'r1', rating: 5 }] });
    }
    if (url === '/api/customer/reviews' && opts.method === 'POST') {
      return Response.json({ review: { _id: 'r2', ...JSON.parse(opts.body) } }, { status: 201 });
    }
    if (url === '/api/customer/notifications') {
      return Response.json({ notifications: [{ id: 'n1', title: 'Confirmed' }] });
    }
    return Response.json({}, { status: 404 });
  });

  assert.equal((await getCustomerProfile()).fullName, 'Asha');
  assert.equal((await updateCustomerProfile({ fullName: 'Asha Rao' })).fullName, 'Asha Rao');
  assert.equal((await listReviews()).length, 1);
  assert.equal((await submitReview({ bookingId: 'b1', rating: 5, comment: 'Great!' }))._id, 'r2');
  assert.equal((await listNotifications()).length, 1);

  const stats = computeCustomerOverviewStats({
    vehicles: [{ _id: 'v1' }, { _id: 'v2' }],
    bookings: [
      { status: 'confirmed', priceEstimate: 50 },
      { status: 'completed', priceEstimate: 80 },
      { status: 'cancelled', priceEstimate: 40 },
    ],
  });
  assert.deepEqual(stats, {
    upcomingCount: 1,
    completedCount: 1,
    vehicleCount: 2,
    totalSpent: 130,
  });
});
