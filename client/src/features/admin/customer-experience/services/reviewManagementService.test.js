import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fetchAdminReviews,
  moderateAdminReview,
  flagAdminReview,
  respondToAdminReview,
} from './reviewManagementService.js';

test('reviewManagementService calls review listing, moderation, flag, and response endpoints with credentials', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    calls.push({ url, credentials: opts.credentials });
    if (url.startsWith('/api/admin/reviews?')) {
      return Response.json({ reviews: [{ _id: 'r1', rating: 5 }], centerAnalysis: [], ratingTrend: [] });
    }
    if (url.endsWith('/moderate')) {
      return Response.json({ moderation: { moderationStatus: 'hidden' } });
    }
    if (url.endsWith('/flag')) {
      return Response.json({ moderation: { moderationStatus: 'flagged' } });
    }
    if (url.endsWith('/response')) {
      return Response.json({ moderation: { officialResponse: { text: 'Thanks!' } } });
    }
    return Response.json({});
  });

  assert.equal((await fetchAdminReviews({ rating: '5' })).reviews.length, 1);
  assert.equal((await moderateAdminReview('r1', { moderationStatus: 'hidden' })).moderation.moderationStatus, 'hidden');
  assert.equal((await flagAdminReview('r1', 'Spam')).moderation.moderationStatus, 'flagged');
  assert.equal((await respondToAdminReview('r1', 'Thanks!')).moderation.officialResponse.text, 'Thanks!');
  assert.ok(calls.every((c) => c.credentials === 'include'));
});
