import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePromoDiscount,
  createCustomerOfferController,
} from '../src/controllers/customerOfferController.js';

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

test('computePromoDiscount computes percentage and flat discounts safely', () => {
  assert.equal(computePromoDiscount({ discountType: 'percentage', discountValue: 20 }, 150), 30);
  assert.equal(computePromoDiscount({ discountType: 'flat', discountValue: 50 }, 35), 35);
});

test('customerOfferController lists active non-expired offers and validates promo codes', async () => {
  const campaigns = [
    {
      _id: 'cmp1',
      title: 'Monsoon Shine',
      promoCode: 'RAIN20',
      discountType: 'percentage',
      discountValue: 20,
      status: 'active',
      endsAt: '2028-01-01T00:00:00Z',
    },
    {
      _id: 'cmp2',
      title: 'Expired Promo',
      promoCode: 'OLD10',
      discountType: 'flat',
      discountValue: 10,
      status: 'active',
      endsAt: '2020-01-01T00:00:00Z',
    },
  ];

  const ctrl = createCustomerOfferController({
    find: () => ({ sort: () => ({ lean: async () => campaigns }) }),
    findOne: ({ promoCode }) => ({
      lean: async () => campaigns.find((c) => c.promoCode === promoCode) || null,
    }),
  });

  const listRes = mockRes();
  await ctrl.listActiveOffers({}, listRes);
  assert.equal(listRes.statusCode, 200);
  assert.equal(listRes.body.offers.length, 1);
  assert.equal(listRes.body.offers[0].promoCode, 'RAIN20');

  const expiredRes = mockRes();
  await ctrl.validatePromoCode({ body: { promoCode: 'old10', amount: 100 } }, expiredRes);
  assert.equal(expiredRes.statusCode, 404);

  const validRes = mockRes();
  await ctrl.validatePromoCode({ body: { promoCode: 'rain20', amount: 100 } }, validRes);
  assert.equal(validRes.statusCode, 200);
  assert.equal(validRes.body.discountAmount, 20);
  assert.equal(validRes.body.finalAmount, 80);
});
