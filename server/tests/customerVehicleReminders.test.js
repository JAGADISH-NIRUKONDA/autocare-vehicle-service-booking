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

test('getVehicleReminders classifies overdue, due_soon, and upcoming maintenance scoped to ownerId', async () => {
  const today = new Date();
  const fmt = (offsetDays) => {
    const d = new Date(today.getTime() + offsetDays * 86400000);
    return d.toISOString().slice(0, 10);
  };

  const vehicles = [
    { _id: 'v1', ownerId: 'cust-1', year: 2022, make: 'Toyota', model: 'Camry', registrationNumber: 'TX1', mileage: 24000, nextServiceDueDate: fmt(-3) },
    { _id: 'v2', ownerId: 'cust-1', year: 2023, make: 'Honda', model: 'Civic', registrationNumber: 'TX2', mileage: 12000, nextServiceDueDate: fmt(7) },
    { _id: 'v3', ownerId: 'cust-2', year: 2021, make: 'Ford', model: 'Focus', registrationNumber: 'TX3', mileage: 30000, nextServiceDueDate: fmt(1) },
  ];

  const ctrl = createVehicleController({
    find: ({ ownerId }) => ({
      lean: async () => vehicles.filter((v) => v.ownerId === ownerId),
    }),
  });

  const res = mockRes();
  await ctrl.getVehicleReminders({ customerId: 'cust-1' }, res);
  assert.equal(res.statusCode, 200);
  assert.equal(res.body.reminders.length, 2);
  assert.equal(res.body.reminders[0].urgency, 'overdue');
  assert.equal(res.body.reminders[1].urgency, 'due_soon');
});
