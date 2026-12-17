import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getTrackingProgress,
  sortStatusTimeline,
  shouldAutoPoll,
  getBookingById,
} from './trackingHelpers.js';

test('getTrackingProgress, shouldAutoPoll, and sortStatusTimeline compute accurate stages', () => {
  assert.equal(shouldAutoPoll('in_progress'), true);
  assert.equal(shouldAutoPoll('completed'), false);
  assert.equal(shouldAutoPoll('cancelled'), false);
  assert.deepEqual(getTrackingProgress('in_progress'), {
    stageIndex: 2,
    percent: 75,
    cancelled: false,
  });
  assert.deepEqual(getTrackingProgress('cancelled'), {
    stageIndex: -1,
    percent: 0,
    cancelled: true,
  });

  const sorted = sortStatusTimeline({
    statusHistory: [
      { status: 'confirmed', timestamp: '2026-12-17T10:00:00Z' },
      { status: 'pending', timestamp: '2026-12-17T09:00:00Z' },
    ],
  });
  assert.equal(sorted[0].status, 'pending');
  assert.equal(sorted[1].status, 'confirmed');
});

test('getBookingById fetches tracking detail with credentials', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    assert.equal(url, '/api/customer/bookings/b1');
    assert.equal(opts.credentials, 'include');
    return Response.json({ booking: { _id: 'b1', status: 'confirmed' } });
  });
  const b = await getBookingById('b1');
  assert.equal(b.status, 'confirmed');
});
