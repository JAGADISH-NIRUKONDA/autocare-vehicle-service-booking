import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fetchAdminCustomers,
  fetchAdminCustomerDetail,
  updateAdminCustomerStatus,
} from './customerManagementService.js';

test('customerManagementService calls directory, detail, and status endpoints with credentials', async (t) => {
  const requests = [];
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    requests.push({ url, method: opts.method || 'GET', credentials: opts.credentials });
    if (url.startsWith('/api/admin/customers?')) {
      return Response.json({ customers: [{ userId: 'c1', accountStatus: 'active' }], summary: { total: 1 } });
    }
    if (url === '/api/admin/customers/c1') {
      return Response.json({ profile: { userId: 'c1' }, vehicles: [], bookings: [], timeline: [] });
    }
    if (url === '/api/admin/customers/c1/status') {
      return Response.json({ accountStatus: { userId: 'c1', status: 'inactive' } });
    }
    return Response.json({}, { status: 404 });
  });

  const dir = await fetchAdminCustomers({ q: 'asha', status: 'active' });
  assert.equal(dir.customers.length, 1);

  const detail = await fetchAdminCustomerDetail('c1');
  assert.equal(detail.profile.userId, 'c1');

  const updated = await updateAdminCustomerStatus('c1', { status: 'inactive', reason: 'Hold' });
  assert.equal(updated.accountStatus.status, 'inactive');

  assert.ok(requests.every((r) => r.credentials === 'include'));
});
