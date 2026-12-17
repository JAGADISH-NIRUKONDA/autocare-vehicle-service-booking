import { adminApiRequest } from './adminCustomerApi.js';

export const COMPLAINT_HANDLERS = [
  { id: 'cx-meera', name: 'Meera Nair' },
  { id: 'cx-arjun', name: 'Arjun Verma' },
  { id: 'cx-lead', name: 'Senior CX Lead' },
];

export const COMPLAINT_CATEGORIES = [
  'Service Quality',
  'Billing & Refund',
  'Delay & Scheduling',
  'Staff Behavior',
  'Damage Claim',
];

export async function fetchComplaints({ q = '', status = 'all', priority = 'all', category = 'all' } = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (status && status !== 'all') params.set('status', status);
  if (priority && priority !== 'all') params.set('priority', priority);
  if (category && category !== 'all') params.set('category', category);
  const qs = params.toString();
  return adminApiRequest(`/api/admin/complaints${qs ? `?${qs}` : ''}`);
}

export async function createComplaint(payload) {
  return adminApiRequest('/api/admin/complaints', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function assignComplaint(id, handler) {
  return adminApiRequest(`/api/admin/complaints/${encodeURIComponent(id)}/assign`, {
    method: 'PATCH',
    body: JSON.stringify({ assigneeId: handler.id, assigneeName: handler.name }),
  });
}

export async function updateComplaintMeta(id, payload) {
  return adminApiRequest(`/api/admin/complaints/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function escalateComplaint(id, { escalatedTo, reason }) {
  return adminApiRequest(`/api/admin/complaints/${encodeURIComponent(id)}/escalate`, {
    method: 'POST',
    body: JSON.stringify({ escalatedTo, reason }),
  });
}

export async function resolveComplaint(id, { resolutionNotes }) {
  return adminApiRequest(`/api/admin/complaints/${encodeURIComponent(id)}/resolve`, {
    method: 'POST',
    body: JSON.stringify({ resolutionNotes }),
  });
}
