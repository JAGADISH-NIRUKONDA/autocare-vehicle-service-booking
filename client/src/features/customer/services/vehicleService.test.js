import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateVehicleForm,
  listVehicles,
  getVehicleReminders,
  getVehicleServiceHistory,
  formatVehicleHistoryCsv,
  getMaintenanceBadge,
  createVehicle,
  updateVehicle,
  deleteVehicle,
} from './vehicleService.js';

test('validateVehicleForm rejects invalid fields and normalizes valid input', () => {
  const invalid = validateVehicleForm({ make: '', model: '', year: 1850, registrationNumber: '', photoUrl: 'ftp://bad' });
  assert.equal(invalid.isValid, false);
  assert.ok(invalid.errors.make);
  assert.ok(invalid.errors.model);
  assert.ok(invalid.errors.year);
  assert.ok(invalid.errors.registrationNumber);
  assert.ok(invalid.errors.photoUrl);

  const valid = validateVehicleForm({
    make: ' Toyota ',
    model: ' Camry ',
    year: '2023',
    registrationNumber: ' tx-4829 ',
    photoUrl: 'https://example.com/car.jpg',
  });
  assert.equal(valid.isValid, true);
  assert.deepEqual(valid.payload, {
    make: 'Toyota',
    model: 'Camry',
    year: 2023,
    registrationNumber: 'TX-4829',
    photoUrl: 'https://example.com/car.jpg',
    mileage: 0,
    nextServiceDueDate: '',
  });
});

test('vehicleService performs CRUD calls and loads reminders with credentials', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    calls.push({ url, method: opts.method || 'GET', credentials: opts.credentials });
    if (url.endsWith('/vehicles/reminders')) {
      return Response.json({ reminders: [{ vehicleId: 'v1', urgency: 'due_soon' }] });
    }
    if (url.endsWith('/vehicles/v1/history')) {
      return Response.json({
        vehicle: { _id: 'v1', year: 2022, make: 'Honda', model: 'Civic', registrationNumber: 'AB12' },
        summary: { totalVisits: 1, completedVisits: 1, totalSpent: 55 },
        bookings: [{ scheduledDate: '2026-12-01', timeSlot: '10:00', serviceName: 'Wash', status: 'completed', priceEstimate: 55 }],
      });
    }
    if (url.endsWith('/vehicles') && (!opts.method || opts.method === 'GET')) {
      return Response.json({ vehicles: [{ _id: 'v1', make: 'Honda', model: 'Civic', year: 2022, registrationNumber: 'AB12' }] });
    }
    if (url.endsWith('/vehicles') && opts.method === 'POST') {
      return Response.json({ vehicle: { _id: 'v2', ...JSON.parse(opts.body) } }, { status: 201 });
    }
    if (url.includes('/vehicles/v2') && opts.method === 'PATCH') {
      return Response.json({ vehicle: { _id: 'v2', ...JSON.parse(opts.body) } });
    }
    if (url.includes('/vehicles/v2') && opts.method === 'DELETE') {
      return Response.json({ message: 'Vehicle removed.', id: 'v2' });
    }
    return Response.json({ message: 'Not found' }, { status: 404 });
  });

  const items = await listVehicles();
  assert.equal(items.length, 1);

  const reminders = await getVehicleReminders();
  assert.equal(reminders[0].urgency, 'due_soon');

  const history = await getVehicleServiceHistory('v1');
  assert.equal(history.summary.totalSpent, 55);
  const csv = formatVehicleHistoryCsv(history);
  assert.ok(csv.includes('Honda Civic'));
  assert.ok(csv.includes('55.00'));

  assert.equal(getMaintenanceBadge('2026-12-10', '2026-12-17').tone, 'overdue');
  assert.equal(getMaintenanceBadge('2026-12-22', '2026-12-17').tone, 'due_soon');
  assert.equal(getMaintenanceBadge('2027-02-01', '2026-12-17').tone, 'ok');
  assert.equal(getMaintenanceBadge('', '2026-12-17'), null);

  const created = await createVehicle({ make: 'Ford', model: 'Focus', year: 2021, registrationNumber: 'CD34' });
  assert.equal(created._id, 'v2');

  const updated = await updateVehicle('v2', { year: 2022 });
  assert.equal(updated.year, 2022);

  const deleted = await deleteVehicle('v2');
  assert.equal(deleted.id, 'v2');

  assert.ok(calls.every((c) => c.credentials === 'include'));
  await assert.rejects(deleteVehicle('missing'), /Not found/);
});
