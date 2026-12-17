import test from 'node:test';
import assert from 'node:assert/strict';
import { createCustomerPaymentController } from '../src/controllers/customerPaymentController.js';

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

test('getSpendingAnalytics aggregates monthly spend, promo savings, and excludes cancelled bookings', async () => {
  const bookings = [
    {
      _id: 'b1',
      customerId: 'cust-1',
      serviceName: 'Ceramic Wash',
      priceEstimate: 80,
      discountAmount: 20,
      scheduledDate: '2026-11-10',
      status: 'completed',
    },
    {
      _id: 'b2',
      customerId: 'cust-1',
      serviceName: 'Oil Change',
      priceEstimate: 60,
      discountAmount: 0,
      scheduledDate: '2026-12-05',
      status: 'confirmed',
    },
    {
      _id: 'b3',
      customerId: 'cust-1',
      serviceName: 'Cancelled Wash',
      priceEstimate: 50,
      discountAmount: 0,
      scheduledDate: '2026-12-06',
      status: 'cancelled',
    },
  ];

  const ctrl = createCustomerPaymentController({
    find: ({ customerId }) => ({
      lean: async () => bookings.filter((b) => b.customerId === customerId),
    }),
  });

  const res = mockRes();
  await ctrl.getSpendingAnalytics({ customerId: 'cust-1' }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.analytics.totalSpent, 140);
  assert.equal(res.body.analytics.totalSaved, 20);
  assert.equal(res.body.analytics.completedServices, 1);
  assert.equal(res.body.analytics.loyalty.points, 140);
  assert.equal(res.body.analytics.loyalty.tier, 'Silver');
  assert.equal(res.body.analytics.monthlySpend.length, 2);
  assert.equal(res.body.analytics.serviceBreakdown.length, 2);
});
