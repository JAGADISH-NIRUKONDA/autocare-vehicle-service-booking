import { apiRequest } from './customerApi.js';

export async function listMyTickets() {
  const data = await apiRequest('/api/customer/support-tickets');
  return data.tickets || [];
}

export async function createMyTicket(payload) {
  const data = await apiRequest('/api/customer/support-tickets', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.ticket;
}

export async function replyToMyTicket(id, message) {
  const data = await apiRequest(`/api/customer/support-tickets/${encodeURIComponent(id)}/messages`, {
    method: 'POST',
    body: JSON.stringify({ message }),
  });
  return data.ticket;
}

export async function listMyComplaints() {
  const data = await apiRequest('/api/customer/complaints');
  return data.complaints || [];
}

export async function createMyComplaint(payload) {
  const data = await apiRequest('/api/customer/complaints', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.complaint;
}
