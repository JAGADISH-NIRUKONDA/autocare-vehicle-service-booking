import test from 'node:test';
import assert from 'node:assert/strict';
import { createVehicleController } from '../src/controllers/customerVehicleController.js';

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

test('getVehicleServiceHistory enforces ownership and summarizes vehicle service records', async () => {
  const vehicles = [
    { _id: 'v1', ownerId: 'cust-1', year: 2022, make: 'Toyota', model: 'Camry', registrationNumber: 'TX1' },
  ];
  const bookings = [
    { _id: 'b1', vehicleId: 'v1', customerId: 'cust-1', serviceName: 'Full Wash', priceEstimate: 50, status: 'completed', scheduledDate: '2026-11-01' },
    { _id: 'b2', vehicleId: 'v1', customerId: 'cust-1', serviceName: 'Oil Change', priceEstimate: 70, status: 'cancelled', scheduledDate: '2026-12-01' },
  ];

  const ctrl = createVehicleController({
    VehicleModel: {
      findOne: ({ _id, ownerId }) => ({
        lean: async () => vehicles.find((v) => v._id === _id && v.ownerId === ownerId) || null,
      }),
    },
    BookingModel: {
      find: ({ vehicleId, customerId }) => ({
        sort: () => ({
          lean: async () => bookings.filter((b) => b.vehicleId === vehicleId && b.customerId === customerId),
        }),
      }),
    },
  });

  const denied = mockRes();
  await ctrl.getVehicleServiceHistory({ customerId: 'cust-2', params: { id: 'v1' } }, denied);
  assert.equal(denied.statusCode, 404);

  const ok = mockRes();
  await ctrl.getVehicleServiceHistory({ customerId: 'cust-1', params: { id: 'v1' } }, ok);
  assert.equal(ok.statusCode, 200);
  assert.equal(ok.body.summary.totalVisits, 2);
  assert.equal(ok.body.summary.completedVisits, 1);
  assert.equal(ok.body.summary.totalSpent, 50);
});
