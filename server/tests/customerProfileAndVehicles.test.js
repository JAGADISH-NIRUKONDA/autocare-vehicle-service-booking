import test from 'node:test';
import assert from 'node:assert/strict';
import { requireCustomerAuth } from '../src/middleware/customerAuth.js';
import { createProfileController } from '../src/controllers/customerProfileController.js';
import { createVehicleController } from '../src/controllers/customerVehicleController.js';

const mockRes = () => {
  const res = {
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
  };
  return res;
};

test('requireCustomerAuth enforces authentication and customer role', () => {
  const unauthRes = mockRes();
  let nextCalled = false;
  requireCustomerAuth({ headers: {} }, unauthRes, () => {
    nextCalled = true;
  });
  assert.equal(unauthRes.statusCode, 401);
  assert.equal(nextCalled, false);

  const wrongRoleRes = mockRes();
  requireCustomerAuth({ user: { id: 'u1', role: 'mechanic' }, headers: {} }, wrongRoleRes, () => {
    nextCalled = true;
  });
  assert.equal(wrongRoleRes.statusCode, 403);
  assert.equal(nextCalled, false);

  const okReq = { user: { id: 'cust-1', role: 'customer' }, headers: {} };
  const okRes = mockRes();
  requireCustomerAuth(okReq, okRes, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(okReq.customerId, 'cust-1');
});

test('customer profile get and update scope to authenticated customerId', async () => {
  let stored = null;
  const FakeProfile = {
    findOne: ({ userId }) => ({
      lean: async () => (stored && stored.userId === userId ? stored : null),
    }),
    findOneAndUpdate: async (filter, update) => {
      assert.equal(filter.userId, 'cust-1');
      stored = { userId: filter.userId, ...update.$set };
      return stored;
    },
  };

  const ctrl = createProfileController(FakeProfile);

  const res1 = mockRes();
  await ctrl.getProfile({ customerId: 'cust-1' }, res1);
  assert.equal(res1.statusCode, 200);
  assert.equal(res1.body.profile.userId, 'cust-1');

  const badEmailRes = mockRes();
  await ctrl.updateProfile({ customerId: 'cust-1', body: { email: 'not-an-email' } }, badEmailRes);
  assert.equal(badEmailRes.statusCode, 400);

  const badMethodRes = mockRes();
  await ctrl.updateProfile(
    { customerId: 'cust-1', body: { savedPaymentMethods: [{ type: 'crypto', label: 'BTC', last4OrHandle: 'x' }] } },
    badMethodRes
  );
  assert.equal(badMethodRes.statusCode, 400);

  const res2 = mockRes();
  await ctrl.updateProfile(
    {
      customerId: 'cust-1',
      body: {
        userId: 'attacker-id',
        fullName: 'Asha Rao',
        email: 'Asha@Example.com',
        addresses: [{ label: 'Home', line1: '12 Main St', city: 'Austin', postalCode: '78701' }],
        savedPaymentMethods: [{ type: 'card', label: 'Personal Visa', last4OrHandle: '4242', isDefault: true }],
      },
    },
    res2
  );
  assert.equal(res2.statusCode, 200);
  assert.equal(res2.body.profile.userId, 'cust-1');
  assert.equal(res2.body.profile.email, 'asha@example.com');
  assert.equal(res2.body.profile.addresses.length, 1);
  assert.equal(res2.body.profile.savedPaymentMethods[0].last4OrHandle, '4242');
});

test('vehicle CRUD validates payload and enforces ownership checks', async () => {
  const vehicles = [
    { _id: 'v1', ownerId: 'cust-1', make: 'Toyota', model: 'Camry', year: 2022, registrationNumber: 'TX100' },
    { _id: 'v2', ownerId: 'cust-2', make: 'Honda', model: 'Civic', year: 2021, registrationNumber: 'TX200' },
  ];

  const FakeVehicle = {
    find: ({ ownerId }) => ({
      sort: () => ({
        lean: async () => vehicles.filter((v) => v.ownerId === ownerId),
      }),
    }),
    create: async (doc) => {
      if (vehicles.some((v) => v.ownerId === doc.ownerId && v.registrationNumber === doc.registrationNumber)) {
        const err = new Error('Duplicate');
        err.code = 11000;
        throw err;
      }
      const created = { _id: `v${vehicles.length + 1}`, ...doc };
      vehicles.push(created);
      return created;
    },
    findOneAndUpdate: async (filter, update) => {
      const idx = vehicles.findIndex((v) => v._id === filter._id && v.ownerId === filter.ownerId);
      if (idx === -1) return null;
      vehicles[idx] = { ...vehicles[idx], ...update.$set };
      return vehicles[idx];
    },
    findOneAndDelete: async (filter) => {
      const idx = vehicles.findIndex((v) => v._id === filter._id && v.ownerId === filter.ownerId);
      if (idx === -1) return null;
      return vehicles.splice(idx, 1)[0];
    },
  };

  const ctrl = createVehicleController(FakeVehicle);

  const listRes = mockRes();
  await ctrl.listVehicles({ customerId: 'cust-1' }, listRes);
  assert.equal(listRes.statusCode, 200);
  assert.equal(listRes.body.vehicles.length, 1);
  assert.equal(listRes.body.vehicles[0]._id, 'v1');

  const createRes = mockRes();
  await ctrl.createVehicle(
    {
      customerId: 'cust-1',
      body: { ownerId: 'cust-2', make: 'Ford', model: 'Focus', year: 2020, registrationNumber: 'abc123' },
    },
    createRes
  );
  assert.equal(createRes.statusCode, 201);
  assert.equal(createRes.body.vehicle.ownerId, 'cust-1');
  assert.equal(createRes.body.vehicle.registrationNumber, 'ABC123');

  const dupRes = mockRes();
  await ctrl.createVehicle(
    { customerId: 'cust-1', body: { make: 'Ford', model: 'Focus', year: 2020, registrationNumber: 'abc123' } },
    dupRes
  );
  assert.equal(dupRes.statusCode, 409);

  // Ownership check: cust-1 cannot update or delete cust-2's vehicle v2
  const forbiddenUpdate = mockRes();
  await ctrl.updateVehicle({ customerId: 'cust-1', params: { id: 'v2' }, body: { model: 'Accord' } }, forbiddenUpdate);
  assert.equal(forbiddenUpdate.statusCode, 404);

  const forbiddenDelete = mockRes();
  await ctrl.deleteVehicle({ customerId: 'cust-1', params: { id: 'v2' } }, forbiddenDelete);
  assert.equal(forbiddenDelete.statusCode, 404);

  // Owner can update and delete their own vehicle
  const ownUpdate = mockRes();
  await ctrl.updateVehicle({ customerId: 'cust-1', params: { id: 'v1' }, body: { year: 2023 } }, ownUpdate);
  assert.equal(ownUpdate.statusCode, 200);
  assert.equal(ownUpdate.body.vehicle.year, 2023);

  const ownDelete = mockRes();
  await ctrl.deleteVehicle({ customerId: 'cust-1', params: { id: 'v1' } }, ownDelete);
  assert.equal(ownDelete.statusCode, 200);
});
