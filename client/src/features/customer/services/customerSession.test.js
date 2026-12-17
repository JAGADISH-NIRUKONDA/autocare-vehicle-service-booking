import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_CUSTOMER_ID,
  getActiveCustomerId,
  setActiveCustomerId,
  resetCustomerSession,
} from './customerSession.js';

test('customerSession manages active customer identity safely', () => {
  assert.equal(getActiveCustomerId(), DEFAULT_CUSTOMER_ID);
  assert.throws(() => setActiveCustomerId('   '), /required/);
  assert.equal(setActiveCustomerId('cust-42'), 'cust-42');
  assert.equal(resetCustomerSession(), DEFAULT_CUSTOMER_ID);
});
