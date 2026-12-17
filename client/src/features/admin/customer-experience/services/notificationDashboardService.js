import { adminApiRequest } from './adminCustomerApi.js';

export async function fetchOperationalNotifications({ q = '', status = 'all', channel = 'all' } = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (status && status !== 'all') params.set('status', status);
  if (channel && channel !== 'all') params.set('channel', channel);
  const qs = params.toString();
  return adminApiRequest(`/api/admin/notifications${qs ? `?${qs}` : ''}`);
}

export async function fetchNotificationTemplates() {
  return adminApiRequest('/api/admin/notifications/templates');
}

export async function createNotificationTemplate(payload) {
  return adminApiRequest('/api/admin/notifications/templates', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function sendOperationalNotification(payload) {
  return adminApiRequest('/api/admin/notifications/send', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function retryOperationalNotification(id) {
  return adminApiRequest(`/api/admin/notifications/${encodeURIComponent(id)}/retry`, {
    method: 'POST',
  });
}
