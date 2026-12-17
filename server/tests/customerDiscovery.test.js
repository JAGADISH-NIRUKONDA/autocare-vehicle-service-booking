import test from 'node:test';
import assert from 'node:assert/strict';
import { createDiscoveryController } from '../src/controllers/customerDiscoveryController.js';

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

test('searchServiceCenters enforces approved status and strips verificationDocuments', async () => {
  let capturedFilter = null;
  const centers = [
    {
      _id: 'c1',
      name: 'Apex Car Wash',
      description: 'Express wash and ceramic detailing',
      approvalStatus: 'approved',
      address: { city: 'Austin', state: 'TX', postalCode: '78701' },
      verificationDocuments: [{ type: 'license', reference: 'secret-doc' }],
      rating: 4.8,
      isAvailable: true,
    },
    {
      _id: 'c2',
      name: 'Pending Garage',
      approvalStatus: 'pending',
      address: { city: 'Austin', state: 'TX', postalCode: '78702' },
    },
  ];

  const FakeCenter = {
    find(filter) {
      capturedFilter = filter;
      return {
        select: () => ({
          sort: () => ({
            lean: async () => centers.filter((c) => c.approvalStatus === filter.approvalStatus),
          }),
        }),
      };
    },
  };

  const { searchServiceCenters } = createDiscoveryController(FakeCenter);

  const res = mockRes();
  await searchServiceCenters({ query: { q: 'Apex', location: 'Austin', minRating: '4.5' } }, res);

  assert.equal(capturedFilter.approvalStatus, 'approved');
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.total, 1);
  assert.equal(res.body.centers[0].name, 'Apex Car Wash');
  assert.equal(res.body.centers[0].verificationDocuments, undefined);

  const filteredOutRes = mockRes();
  await searchServiceCenters({ query: { serviceType: 'Brake' } }, filteredOutRes);
  assert.equal(filteredOutRes.body.total, 0);
});
