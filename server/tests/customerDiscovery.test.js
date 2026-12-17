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

test('getCenterSlotAvailability marks booked slots unavailable and rejects unapproved centers', async () => {
  const centers = [
    { _id: 'c1', approvalStatus: 'approved', isAvailable: true },
    { _id: 'c2', approvalStatus: 'pending', isAvailable: true },
  ];
  const bookings = [
    { centerId: 'c1', scheduledDate: '2027-02-01', timeSlot: '09:00', status: 'confirmed' },
    { centerId: 'c1', scheduledDate: '2027-02-01', timeSlot: '12:00', status: 'cancelled' },
  ];

  const { getCenterSlotAvailability } = createDiscoveryController({
    CenterModel: {
      findOne: (f) => ({
        lean: async () =>
          centers.find((c) => c._id === f._id && c.approvalStatus === f.approvalStatus) || null,
      }),
    },
    BookingModel: {
      find: (f) => ({
        lean: async () =>
          bookings.filter(
            (b) =>
              b.centerId === f.centerId &&
              b.scheduledDate === f.scheduledDate &&
              f.status.$in.includes(b.status)
          ),
      }),
    },
  });

  const denied = mockRes();
  await getCenterSlotAvailability({ params: { id: 'c2' }, query: { date: '2027-02-01' } }, denied);
  assert.equal(denied.statusCode, 404);

  const ok = mockRes();
  await getCenterSlotAvailability({ params: { id: 'c1' }, query: { date: '2027-02-01' } }, ok);
  assert.equal(ok.statusCode, 200);
  const slot0900 = ok.body.slots.find((s) => s.time === '09:00');
  const slot1200 = ok.body.slots.find((s) => s.time === '12:00');
  assert.equal(slot0900.available, false);
  assert.equal(slot1200.available, true);
});
