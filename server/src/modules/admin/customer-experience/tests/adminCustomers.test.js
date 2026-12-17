import test from 'node:test';
import assert from 'node:assert/strict';
import { requireAuth, requireRole } from '../../../../middleware/authMiddleware.js';
import { createAdminCustomerController } from '../controllers/adminCustomerController.js';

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

test('admin customer routes reject unauthenticated and non-admin callers', () => {
  const unauthRes = mockRes();
  requireAuth({ headers: {} }, unauthRes, () => {});
  assert.equal(unauthRes.statusCode, 401);

  const nonAdminRes = mockRes();
  requireRole('admin')({ user: { id: 'u1', role: 'customer' } }, nonAdminRes, () => {});
  assert.equal(nonAdminRes.statusCode, 403);
});

test('adminCustomerController lists, inspects, and toggles customer accounts', async () => {
  const profiles = [
    { userId: 'c1', fullName: 'Asha Rao', email: 'asha@example.com', phone: '9876543210', createdAt: '2026-12-01T09:00:00Z' },
    { userId: 'c2', fullName: 'Vikram Sen', email: 'vikram@example.com', phone: '9876500000', createdAt: '2026-12-02T09:00:00Z' },
  ];
  const vehicles = [
    { _id: 'v1', ownerId: 'c1', make: 'Toyota', model: 'Camry', year: 2023, registrationNumber: 'KA01AB1234', createdAt: '2026-12-03T10:00:00Z' },
  ];
  const bookings = [
    { _id: 'b1', customerId: 'c1', serviceName: 'Ceramic Wash', priceEstimate: 120, status: 'completed', paymentState: 'paid', scheduledDate: '2026-12-10', timeSlot: '10:00', createdAt: '2026-12-09T09:00:00Z', statusHistory: [{ status: 'completed', note: 'Done', timestamp: '2026-12-10T11:00:00Z' }] },
  ];
  const statuses = [
    { userId: 'c2', status: 'inactive', reason: 'Requested hold', history: [] },
  ];

  const ctrl = createAdminCustomerController({
    ProfileModel: {
      find: () => ({ lean: async () => profiles }),
      findOne: ({ userId }) => ({ lean: async () => profiles.find((p) => p.userId === userId) || null }),
    },
    VehicleModel: {
      find: (f) => ({
        lean: async () => (f.ownerId ? vehicles.filter((v) => v.ownerId === f.ownerId) : vehicles),
        sort: () => ({ lean: async () => vehicles.filter((v) => v.ownerId === f.ownerId) }),
      }),
    },
    BookingModel: {
      find: (f) => ({
        lean: async () => (f.customerId ? bookings.filter((b) => b.customerId === f.customerId) : bookings),
        sort: () => ({ lean: async () => bookings.filter((b) => b.customerId === f.customerId) }),
      }),
    },
    AccountStatusModel: {
      find: () => ({ lean: async () => statuses }),
      findOne: ({ userId }) => ({ lean: async () => statuses.find((s) => s.userId === userId) || null }),
      findOneAndUpdate: async (filter, update) => {
        const idx = statuses.findIndex((s) => s.userId === filter.userId);
        const next = {
          userId: filter.userId,
          ...update.$set,
          history: [update.$push.history],
        };
        if (idx >= 0) statuses[idx] = next;
        else statuses.push(next);
        return next;
      },
    },
  });

  // 1. Directory + search + status filter
  const dirRes = mockRes();
  await ctrl.listCustomers({ query: { q: 'asha', status: 'active' } }, dirRes);
  assert.equal(dirRes.statusCode, 200);
  assert.equal(dirRes.body.customers.length, 1);
  assert.equal(dirRes.body.customers[0].totalSpent, 120);

  const inactiveRes = mockRes();
  await ctrl.listCustomers({ query: { status: 'inactive' } }, inactiveRes);
  assert.equal(inactiveRes.body.customers.length, 1);
  assert.equal(inactiveRes.body.customers[0].userId, 'c2');

  // 2. Customer details (vehicles, spending summary, timeline)
  const detailRes = mockRes();
  await ctrl.getCustomerDetails({ params: { id: 'c1' } }, detailRes);
  assert.equal(detailRes.statusCode, 200);
  assert.equal(detailRes.body.vehicles.length, 1);
  assert.equal(detailRes.body.spendingSummary.totalSpent, 120);
  assert.ok(detailRes.body.timeline.length >= 3);

  const missingRes = mockRes();
  await ctrl.getCustomerDetails({ params: { id: 'unknown' } }, missingRes);
  assert.equal(missingRes.statusCode, 404);

  // 3. Activate/deactivate validation & update
  const badStatus = mockRes();
  await ctrl.updateCustomerStatus({ params: { id: 'c1' }, body: { status: 'banned' }, user: { id: 'a1' } }, badStatus);
  assert.equal(badStatus.statusCode, 400);

  const toggleRes = mockRes();
  await ctrl.updateCustomerStatus(
    { params: { id: 'c1' }, body: { status: 'inactive', reason: 'Verification pending' }, user: { id: 'admin-1' } },
    toggleRes
  );
  assert.equal(toggleRes.statusCode, 200);
  assert.equal(toggleRes.body.accountStatus.status, 'inactive');
});
