import { adminApiRequest } from './adminCustomerApi.js';

export async function fetchAdminReviews({ q = '', rating = 'all', status = 'all' } = {}) {
  const params = new URLSearchParams();
  if (q.trim()) params.set('q', q.trim());
  if (rating && rating !== 'all') params.set('rating', String(rating));
  if (status && status !== 'all') params.set('status', status);
  const qs = params.toString();
  return adminApiRequest(`/api/admin/reviews${qs ? `?${qs}` : ''}`);
}

export async function moderateAdminReview(id, { moderationStatus, moderationNote = '' }) {
  return adminApiRequest(`/api/admin/reviews/${encodeURIComponent(id)}/moderate`, {
    method: 'PATCH',
    body: JSON.stringify({ moderationStatus, moderationNote }),
  });
}

export async function flagAdminReview(id, reason) {
  return adminApiRequest(`/api/admin/reviews/${encodeURIComponent(id)}/flag`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
}

export async function respondToAdminReview(id, text) {
  return adminApiRequest(`/api/admin/reviews/${encodeURIComponent(id)}/response`, {
    method: 'POST',
    body: JSON.stringify({ text }),
  });
}
