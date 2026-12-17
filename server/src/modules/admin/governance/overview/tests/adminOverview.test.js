import test from 'node:test';
import assert from 'node:assert/strict';
import CustomerProfile from '../../../../../models/CustomerProfile.js';
import ServiceCenter from '../../../../../models/ServiceCenter.js';
import Booking from '../../../../../models/Booking.js';
import { getPlatformOverview } from '../controllers/adminOverviewController.js';
import { requireAuth, requireRole } from '../../../../../middleware/authMiddleware.js';

function createMockRes() {
  return {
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
  };
}

test('requireAuth rejects unauthenticated request with 401', () => {
  const req = { headers: {} };
  const res = createMockRes();
  let nextCalled = false;

  requireAuth(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 401);
});

test('requireRole rejects non-admin user with 403', () => {
  const req = { user: { id: 'u1', role: 'customer' } };
  const res = createMockRes();
  let nextCalled = false;

  requireRole('admin')(req, res, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, false);
  assert.equal(res.statusCode, 403);
});

test('getPlatformOverview returns 200 with zeroed totals on empty database', async () => {
  const origCustomerCount = CustomerProfile.countDocuments;
  const origCenterCount = ServiceCenter.countDocuments;
  const origBookingCount = Booking.countDocuments;
  const origBookingAgg = Booking.aggregate;

  CustomerProfile.countDocuments = async () => 0;
  ServiceCenter.countDocuments = async () => 0;
  Booking.countDocuments = async () => 0;
  Booking.aggregate = async () => [];

  try {
    const req = { query: {} };
    const res = createMockRes();
    await getPlatformOverview(req, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body.totals, {
      totalUsers: 0,
      totalServiceCenters: 0,
      pendingServiceCenterApprovals: 0,
      totalBookings: 0,
      totalRevenue: 0,
    });
    assert.equal(res.body.dateRange, null);
  } finally {
    CustomerProfile.countDocuments = origCustomerCount;
    ServiceCenter.countDocuments = origCenterCount;
    Booking.countDocuments = origBookingCount;
    Booking.aggregate = origBookingAgg;
  }
});

test('getPlatformOverview returns 400 for invalid date format or range', async () => {
  const reqBadFormat = { query: { startDate: '2026-13-45', endDate: '2026-12-01' } };
  const resBadFormat = createMockRes();
  await getPlatformOverview(reqBadFormat, resBadFormat);
  assert.equal(resBadFormat.statusCode, 400);

  const reqInverted = { query: { startDate: '2026-12-10', endDate: '2026-12-01' } };
  const resInverted = createMockRes();
  await getPlatformOverview(reqInverted, resInverted);
  assert.equal(resInverted.statusCode, 400);

  const reqFuture = { query: { startDate: '2099-01-01', endDate: '2099-01-02' } };
  const resFuture = createMockRes();
  await getPlatformOverview(reqFuture, resFuture);
  assert.equal(resFuture.statusCode, 400);
});

test('getPlatformOverview returns 500 when database query fails', async () => {
  const origCustomerCount = CustomerProfile.countDocuments;
  CustomerProfile.countDocuments = async () => {
    throw new Error('DB connection lost');
  };

  try {
    const req = { query: {} };
    const res = createMockRes();
    await getPlatformOverview(req, res);

    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, { message: 'Failed to load platform overview' });
  } finally {
    CustomerProfile.countDocuments = origCustomerCount;
  }
});
