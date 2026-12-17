import { adminApiRequest } from './adminCustomerApi.js';

export const SUPPORT_AGENTS = [
  { id: 'agent-meera', name: 'Meera Nair' },
  { id: 'agent-arjun', name: 'Arjun Verma' },
  { id: 'agent-priya', name: 'Priya Menon' },
];

export async function fetchSupportTickets({ q = '', status = 'all', priority = 'all' } = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (status && status !== 'all') params.set('status', status);
  if (priority && priority !== 'all') params.set('priority', priority);
  const qs = params.toString();
  return adminApiRequest(`/api/admin/support-tickets${qs ? `?${qs}` : ''}`);
}

export async function createSupportTicket(payload) {
  return adminApiRequest('/api/admin/support-tickets', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function fetchSupportTicketDetail(id) {
  return adminApiRequest(`/api/admin/support-tickets/${encodeURIComponent(id)}`);
}

export async function assignSupportTicket(id, agent) {
  return adminApiRequest(`/api/admin/support-tickets/${encodeURIComponent(id)}/assign`, {
    method: 'PATCH',
    body: JSON.stringify({ agentId: agent.id, agentName: agent.name }),
  });
}

export async function updateSupportTicketMeta(id, { status, priority }) {
  return adminApiRequest(`/api/admin/support-tickets/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify({ status, priority }),
  });
}

export async function addSupportTicketReply(id, payload) {
  return adminApiRequest(`/api/admin/support-tickets/${encodeURIComponent(id)}/messages`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
