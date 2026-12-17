import test from 'node:test';
import assert from 'node:assert/strict';
import { createServiceDetailController } from '../src/controllers/customerServiceDetailController.js';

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

test('getServiceDetail returns approved center with packages and hides unapproved centers', async () => {
  const centers = [
    {
      _id: '507f1f77bcf86cd799439011',
      name: 'Precision Auto Spa',
      approvalStatus: 'approved',
      address: { city: 'Austin', state: 'TX' },
      verificationDocuments: [{ type: 'tax', reference: 'hidden' }],
    },
    {
      _id: '507f1f77bcf86cd799439012',
      name: 'Unapproved Center',
      approvalStatus: 'pending',
    },
  ];
  const packages = [
    {
      _id: '507f1f77bcf86cd799439021',
      centerId: '507f1f77bcf86cd799439011',
      name: 'Full Exterior & Interior Wash',
      priceEstimate: 49,
      durationMinutes: 45,
      inclusions: ['Foam wash', 'Vacuuming', 'Tire shine'],
      isActive: true,
    },
    {
      _id: '507f1f77bcf86cd799439022',
      centerId: '507f1f77bcf86cd799439012',
      name: 'Hidden Package',
      priceEstimate: 99,
      durationMinutes: 60,
      isActive: true,
    },
  ];

  const FakeCenter = {
    findOne: (filter) => ({
      select: () => ({
        lean: async () =>
          centers.find(
            (c) => String(c._id) === String(filter._id) && c.approvalStatus === filter.approvalStatus
          ) || null,
      }),
    }),
  };
  const FakePackage = {
    find: (filter) => ({
      sort: () => ({
        lean: async () => packages.filter((p) => String(p.centerId) === String(filter.centerId)),
      }),
    }),
    findOne: (filter) => ({
      lean: async () => packages.find((p) => String(p._id) === String(filter._id)) || null,
    }),
  };

  const reviews = [
    { _id: 'r1', centerId: '507f1f77bcf86cd799439011', rating: 5, comment: 'Spotless!', createdAt: '2026-12-10' },
    { _id: 'r2', centerId: '507f1f77bcf86cd799439011', rating: 1, comment: 'Hidden spam', createdAt: '2026-12-11' },
  ];
  const moderations = [
    { reviewId: 'r1', moderationStatus: 'published', officialResponse: { text: 'Thanks!' } },
    { reviewId: 'r2', moderationStatus: 'hidden' },
  ];

  const { getServiceDetail } = createServiceDetailController({
    CenterModel: FakeCenter,
    PackageModel: FakePackage,
    ReviewModel: {
      find: (f) => ({
        sort: () => ({
          lean: async () => reviews.filter((r) => String(r.centerId) === String(f.centerId)),
        }),
      }),
    },
    ModerationModel: {
      find: () => ({ lean: async () => moderations }),
    },
  });

  // Lookup by center ID
  const res1 = mockRes();
  await getServiceDetail({ params: { id: '507f1f77bcf86cd799439011' } }, res1);
  assert.equal(res1.statusCode, 200);
  assert.equal(res1.body.center.name, 'Precision Auto Spa');
  assert.equal(res1.body.center.verificationDocuments, undefined);
  assert.equal(res1.body.packages.length, 1);
  assert.equal(res1.body.reviews.length, 1);
  assert.equal(res1.body.reviews[0].officialResponse, 'Thanks!');
  assert.equal(res1.body.center.rating, 5);

  // Lookup by package ID belonging to approved center
  const res2 = mockRes();
  await getServiceDetail({ params: { id: '507f1f77bcf86cd799439021' } }, res2);
  assert.equal(res2.statusCode, 200);
  assert.equal(res2.body.selectedPackage.name, 'Full Exterior & Interior Wash');

  // Unapproved center package returns 404
  const res3 = mockRes();
  await getServiceDetail({ params: { id: '507f1f77bcf86cd799439022' } }, res3);
  assert.equal(res3.statusCode, 404);
});
