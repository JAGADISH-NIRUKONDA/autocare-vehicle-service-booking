import { adminApiRequest } from './adminCustomerApi.js';

export const AUDIENCE_OPTIONS = [
  { value: 'all_customers', label: 'All Customers' },
  { value: 'frequent_bookers', label: 'Frequent Bookers (3+ visits)' },
  { value: 'inactive_customers', label: 'Inactive Customers (60+ days)' },
  { value: 'new_signups', label: 'New Signups' },
  { value: 'vip_spenders', label: 'VIP High-Spend Customers' },
];

export async function fetchCampaigns({ q = '', status = 'all', audience = 'all' } = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (status && status !== 'all') params.set('status', status);
  if (audience && audience !== 'all') params.set('audience', audience);
  const qs = params.toString();
  return adminApiRequest(`/api/admin/campaigns${qs ? `?${qs}` : ''}`);
}

export async function createCampaign(payload) {
  return adminApiRequest('/api/admin/campaigns', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateCampaignStatus(id, status) {
  return adminApiRequest(`/api/admin/campaigns/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  });
}

export async function fetchCampaignReport(id) {
  return adminApiRequest(`/api/admin/campaigns/${encodeURIComponent(id)}/report`);
}
