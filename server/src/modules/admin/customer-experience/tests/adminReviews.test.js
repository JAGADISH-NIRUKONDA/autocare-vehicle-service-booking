import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdminReviewController } from '../controllers/adminReviewController.js';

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

test('adminReviewController lists reviews, analyzes center ratings/trends, moderates, flags, and responds', async () => {
  const reviews = [
    { _id: 'r1', centerId: 'c1', customerId: 'u1', rating: 5, comment: 'Great service!', createdAt: '2026-11-10T10:00:00Z' },
    { _id: 'r2', centerId: 'c1', customerId: 'u2', rating: 2, comment: 'Spam words here', createdAt: '2026-12-05T10:00:00Z' },
  ];
  const centers = [{ _id: 'c1', name: 'Apex AutoCare' }];
  const moderations = [];

  const ctrl = createAdminReviewController({
    ReviewModel: {
      find: () => ({ sort: () => ({ lean: async () => reviews }) }),
      findOne: ({ _id }) => ({ lean: async () => reviews.find((r) => r._id === _id) || null }),
    },
    CenterModel: {
      find: () => ({ select: () => ({ lean: async () => centers }) }),
    },
    ModerationModel: {
      find: () => ({ lean: async () => moderations }),
      findOneAndUpdate: async (filter, update) => {
        const idx = moderations.findIndex((m) => m.reviewId === filter.reviewId);
        const next = { ...(idx >= 0 ? moderations[idx] : { reviewId: filter.reviewId }), ...update.$set };
        if (idx >= 0) moderations[idx] = next;
        else moderations.push(next);
        return next;
      },
    },
  });

  // 1. Flag review
  const flagRes = mockRes();
  await ctrl.flagReview({ params: { id: 'r2' }, body: { reason: 'Abusive language' }, user: { id: 'a1' } }, flagRes);
  assert.equal(flagRes.statusCode, 200);
  assert.equal(flagRes.body.moderation.moderationStatus, 'flagged');

  // 2. Moderate to hidden
  const modRes = mockRes();
  await ctrl.moderateReview(
    { params: { id: 'r2' }, body: { moderationStatus: 'hidden', moderationNote: 'Removed per policy' }, user: { id: 'a1' } },
    modRes
  );
  assert.equal(modRes.statusCode, 200);
  assert.equal(modRes.body.moderation.moderationStatus, 'hidden');

  // 3. Official response
  const respRes = mockRes();
  await ctrl.respondToReview(
    { params: { id: 'r1' }, body: { text: 'Thank you for visiting Apex!' }, user: { id: 'a1' } },
    respRes
  );
  assert.equal(respRes.statusCode, 200);
  assert.equal(respRes.body.moderation.officialResponse.text, 'Thank you for visiting Apex!');

  // 4. List + analysis + trend
  const listRes = mockRes();
  await ctrl.listReviews({ query: { rating: '5' } }, listRes);
  assert.equal(listRes.statusCode, 200);
  assert.equal(listRes.body.reviews.length, 1);
  assert.equal(listRes.body.centerAnalysis[0].avgRating, 3.5);
  assert.equal(listRes.body.ratingTrend.length, 2);
});
