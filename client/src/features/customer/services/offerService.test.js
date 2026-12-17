import test from 'node:test';
import assert from 'node:assert/strict';
import { listActiveOffers, validatePromoCode } from './offerService.js';

test('offerService loads active offers and validates promo codes with credentials', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    assert.equal(opts.credentials, 'include');
    if (url === '/api/customer/offers') {
      return Response.json({ offers: [{ promoCode: 'SAVE15', discountValue: 15 }] });
    }
    if (url === '/api/customer/offers/validate') {
      return Response.json({ valid: true, promoCode: 'SAVE15', discountAmount: 15, finalAmount: 85 });
    }
    return Response.json({}, { status: 404 });
  });

  const offers = await listActiveOffers();
  assert.equal(offers[0].promoCode, 'SAVE15');

  const check = await validatePromoCode('SAVE15', 100);
  assert.equal(check.finalAmount, 85);
});
