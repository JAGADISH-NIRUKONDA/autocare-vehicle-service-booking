import { adminApiRequest } from './adminCustomerApi.js';

export async function fetchAdminCustomers({ q = '', status = 'all' } = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (status && status !== 'all') params.set('status', status);
  const qs = params.toString();
  return adminApiRequest(`/api/admin/customers${qs ? `?${qs}` : ''}`);
}

export async function fetchAdminCustomerDetail(id) {
  return adminApiRequest(`/api/admin/customers/${encodeURIComponent(id)}`);
}

export async function updateAdminCustomerStatus(id, { status, reason = '' }) {
  return adminApiRequest(`/api/admin/customers/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, reason }),
  });
}
