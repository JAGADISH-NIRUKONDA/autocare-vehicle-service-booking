import test from 'node:test';
import assert from 'node:assert/strict';
import { getServiceDetail, formatDuration, formatPrice } from './serviceDetailService.js';

test('formatDuration and formatPrice format service metadata cleanly', () => {
  assert.equal(formatDuration(45), '45 mins');
  assert.equal(formatDuration(90), '1h 30m');
  assert.equal(formatDuration(120), '2h');
  assert.equal(formatPrice(49.5), '$49.50');
});

test('getServiceDetail fetches encoded endpoint with credentials', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    assert.equal(url, '/api/customer/services/c%2F1');
    assert.equal(opts.credentials, 'include');
    return Response.json({
      center: { _id: 'c/1', name: 'AutoSpa' },
      packages: [{ _id: 'p1', name: 'Express Wash', priceEstimate: 35, durationMinutes: 30 }],
    });
  });

  const data = await getServiceDetail('c/1');
  assert.equal(data.center.name, 'AutoSpa');
  assert.equal(data.packages.length, 1);
});
