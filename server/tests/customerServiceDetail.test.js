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

  const { getServiceDetail } = createServiceDetailController({
    CenterModel: FakeCenter,
    PackageModel: FakePackage,
  });

  // Lookup by center ID
  const res1 = mockRes();
  await getServiceDetail({ params: { id: '507f1f77bcf86cd799439011' } }, res1);
  assert.equal(res1.statusCode, 200);
  assert.equal(res1.body.center.name, 'Precision Auto Spa');
  assert.equal(res1.body.center.verificationDocuments, undefined);
  assert.equal(res1.body.packages.length, 1);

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
