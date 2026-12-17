import test from 'node:test';
import assert from 'node:assert/strict';
import { createBookingController } from '../src/controllers/bookingController.js';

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

const futureDate = '2027-01-15';

test('createBooking enforces vehicle ownership, center approval, slot conflicts, and authoritative status', async () => {
  const vehicles = [{ _id: 'v1', ownerId: 'cust-1' }];
  const centers = [
    { _id: 'c1', name: 'Apex Care', approvalStatus: 'approved', isAvailable: true },
    { _id: 'c2', name: 'Pending Care', approvalStatus: 'pending', isAvailable: true },
  ];
  const packages = [
    {
      _id: 'p1',
      centerId: 'c1',
      name: 'Full Wash',
      priceEstimate: 60,
      isActive: true,
      availableSlots: ['09:00', '10:30'],
    },
  ];
  const bookings = [
    {
      _id: 'b-existing',
      centerId: 'c1',
      scheduledDate: futureDate,
      timeSlot: '09:00',
      status: 'confirmed',
    },
  ];

  const ctrl = createBookingController({
    VehicleModel: {
      findOne: (f) => ({
        lean: async () => vehicles.find((v) => v._id === f._id && v.ownerId === f.ownerId) || null,
      }),
    },
    CenterModel: {
      findOne: (f) => ({
        lean: async () =>
          centers.find((c) => c._id === f._id && c.approvalStatus === f.approvalStatus) || null,
      }),
    },
    PackageModel: {
      findOne: (f) => ({
        lean: async () => packages.find((p) => p._id === f._id && p.centerId === f.centerId) || null,
      }),
    },
    BookingModel: {
      findOne: (f) => ({
        lean: async () =>
          bookings.find(
            (b) =>
              b.centerId === f.centerId &&
              b.scheduledDate === f.scheduledDate &&
              b.timeSlot === f.timeSlot &&
              f.status.$in.includes(b.status)
          ) || null,
      }),
      create: async (doc) => {
        const created = { _id: `b-${bookings.length + 1}`, ...doc };
        bookings.push(created);
        return created;
      },
    },
  });

  // 1. Unowned vehicle -> 403
  const resOwnership = mockRes();
  await ctrl.createBooking(
    {
      customerId: 'cust-2',
      body: { vehicleId: 'v1', centerId: 'c1', scheduledDate: futureDate, timeSlot: '10:30' },
    },
    resOwnership
  );
  assert.equal(resOwnership.statusCode, 403);

  // 2. Unapproved center -> 400
  const resUnapproved = mockRes();
  await ctrl.createBooking(
    {
      customerId: 'cust-1',
      body: { vehicleId: 'v1', centerId: 'c2', scheduledDate: futureDate, timeSlot: '10:30' },
    },
    resUnapproved
  );
  assert.equal(resUnapproved.statusCode, 400);

  // 3. Slot conflict -> 409
  const resConflict = mockRes();
  await ctrl.createBooking(
    {
      customerId: 'cust-1',
      body: {
        vehicleId: 'v1',
        centerId: 'c1',
        packageId: 'p1',
        scheduledDate: futureDate,
        timeSlot: '09:00',
      },
    },
    resConflict
  );
  assert.equal(resConflict.statusCode, 409);

  // 4. Valid booking -> 201 with server-authoritative status & price
  const resOk = mockRes();
  await ctrl.createBooking(
    {
      customerId: 'cust-1',
      body: {
        vehicleId: 'v1',
        centerId: 'c1',
        packageId: 'p1',
        scheduledDate: futureDate,
        timeSlot: '10:30',
        status: 'completed',
        priceEstimate: 1,
      },
    },
    resOk
  );
  assert.equal(resOk.statusCode, 201);
  assert.equal(resOk.body.booking.status, 'pending');
  assert.equal(resOk.body.booking.priceEstimate, 60);
  assert.equal(resOk.body.booking.statusHistory.length, 1);

  // 5. pickup_dropoff without address -> 400
  const missingAddrRes = mockRes();
  await ctrl.createBooking(
    {
      customerId: 'cust-1',
      body: {
        vehicleId: 'v1',
        centerId: 'c1',
        packageId: 'p1',
        scheduledDate: '2027-01-16',
        timeSlot: '09:00',
        serviceMode: 'pickup_dropoff',
      },
    },
    missingAddrRes
  );
  assert.equal(missingAddrRes.statusCode, 400);

  // 6. pickup_dropoff with valid address -> 201
  const pickupOk = mockRes();
  await ctrl.createBooking(
    {
      customerId: 'cust-1',
      body: {
        vehicleId: 'v1',
        centerId: 'c1',
        packageId: 'p1',
        scheduledDate: '2027-01-16',
        timeSlot: '09:00',
        serviceMode: 'pickup_dropoff',
        pickupAddress: { label: 'Home', line1: '12 Main St', city: 'Austin' },
      },
    },
    pickupOk
  );
  assert.equal(pickupOk.statusCode, 201);
  assert.equal(pickupOk.body.booking.serviceMode, 'pickup_dropoff');
  assert.equal(pickupOk.body.booking.pickupAddress.line1, '12 Main St');
});
