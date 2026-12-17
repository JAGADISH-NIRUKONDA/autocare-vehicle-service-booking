import test from 'node:test';
import assert from 'node:assert/strict';
import Booking from '../../../../../models/Booking.js';
import Review from '../../../../../models/Review.js';
import ServiceCenter from '../../../../../models/ServiceCenter.js';
import Complaint from '../../../customer-experience/models/Complaint.js';
import {
  getCustomerSatisfaction,
  getServiceCenterPerformance,
  getMechanicPerformance,
  getBookingQualityAnalytics,
} from '../controllers/qualityController.js';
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
  const res = createMockRes();
  requireAuth({ headers: {} }, res, () => {});
  assert.equal(res.statusCode, 401);
});

test('requireRole rejects non-admin user with 403', () => {
  const res = createMockRes();
  requireRole('admin')({ user: { id: 'u1', role: 'customer' } }, res, () => {});
  assert.equal(res.statusCode, 403);
});

test('getCustomerSatisfaction returns 400 for invalid date ranges', async () => {
  const resBad = createMockRes();
  await getCustomerSatisfaction(
    { query: { startDate: '2026-12-10', endDate: '2026-12-01' } },
    resBad
  );
  assert.equal(resBad.statusCode, 400);

  const resFuture = createMockRes();
  await getCustomerSatisfaction(
    { query: { startDate: '2099-01-01', endDate: '2099-01-02' } },
    resFuture
  );
  assert.equal(resFuture.statusCode, 400);
});

test('getCustomerSatisfaction returns 200 with zeroed metrics on empty dataset', async () => {
  const origAgg = Review.aggregate;
  const origFind = Review.find;

  Review.aggregate = async () => [];
  Review.find = () => ({
    select: () => ({
      sort: () => ({
        limit: () => ({
          lean: async () => [],
        }),
      }),
    }),
  });

  try {
    const res = createMockRes();
    await getCustomerSatisfaction({ query: {} }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.averageRating, 0);
    assert.equal(res.body.data.totalFeedback, 0);
    assert.equal(res.body.data.distribution.length, 5);
    assert.deepEqual(res.body.data.recentFeedback, []);
  } finally {
    Review.aggregate = origAgg;
    Review.find = origFind;
  }
});

test('getServiceCenterPerformance validates sortBy and pagination', async () => {
  const resBadSort = createMockRes();
  await getServiceCenterPerformance({ query: { sortBy: 'invalid' } }, resBadSort);
  assert.equal(resBadSort.statusCode, 400);

  const resBadPage = createMockRes();
  await getServiceCenterPerformance({ query: { page: '0' } }, resBadPage);
  assert.equal(resBadPage.statusCode, 400);
});

test('getServiceCenterPerformance returns 200 with empty data on empty DB', async () => {
  const origCenterFind = ServiceCenter.find;
  const origBookingAgg = Booking.aggregate;
  const origReviewAgg = Review.aggregate;

  ServiceCenter.find = () => ({ select: () => ({ lean: async () => [] }) });
  Booking.aggregate = async () => [];
  Review.aggregate = async () => [];

  try {
    const res = createMockRes();
    await getServiceCenterPerformance({ query: {} }, res);
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body.data, []);
    assert.equal(res.body.pagination.total, 0);
  } finally {
    ServiceCenter.find = origCenterFind;
    Booking.aggregate = origBookingAgg;
    Review.aggregate = origReviewAgg;
  }
});

test('getMechanicPerformance validates sortBy and pagination', async () => {
  const resBadSort = createMockRes();
  await getMechanicPerformance({ query: { sortBy: 'invalid' } }, resBadSort);
  assert.equal(resBadSort.statusCode, 400);

  const resBadPage = createMockRes();
  await getMechanicPerformance({ query: { page: '0' } }, resBadPage);
  assert.equal(resBadPage.statusCode, 400);
});

test('getMechanicPerformance returns 200 with empty data and limitation notice', async () => {
  const res = createMockRes();
  await getMechanicPerformance({ query: {} }, res);
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body.data, []);
  assert.ok(res.body.limitation);
});

test('getBookingQualityAnalytics validates status filter', async () => {
  const resBadStatus = createMockRes();
  await getBookingQualityAnalytics({ query: { status: 'invalid_status' } }, resBadStatus);
  assert.equal(resBadStatus.statusCode, 400);
});

test('getBookingQualityAnalytics returns 200 with zeroed KPIs on empty DB', async () => {
  const origBookingAgg = Booking.aggregate;
  const origComplaintAgg = Complaint.aggregate;

  Booking.aggregate = async () => [];
  Complaint.aggregate = async () => [];

  try {
    const res = createMockRes();
    await getBookingQualityAnalytics({ query: {} }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.kpis.totalBookings, 0);
    assert.equal(res.body.data.kpis.completionRate, 0);
    assert.equal(res.body.data.kpis.totalComplaints, 0);
  } finally {
    Booking.aggregate = origBookingAgg;
    Complaint.aggregate = origComplaintAgg;
  }
});
