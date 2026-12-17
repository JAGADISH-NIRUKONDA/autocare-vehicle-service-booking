import { apiRequest } from './customerApi.js';

export const SERVICE_TYPE_OPTIONS = [
  'All',
  'Car Wash',
  'Detailing',
  'Oil & Filter',
  'Brake & Tire',
  'Full Service',
];

export async function searchServiceCenters(filters = {}) {
  const params = new URLSearchParams();
  if (filters.q?.trim()) params.set('q', filters.q.trim());
  if (filters.location?.trim()) params.set('location', filters.location.trim());
  if (filters.serviceType && filters.serviceType !== 'All') {
    params.set('serviceType', filters.serviceType);
  }
  if (filters.minRating) params.set('minRating', String(filters.minRating));
  if (filters.availableOnly) params.set('availableOnly', 'true');

  const query = params.toString();
  const data = await apiRequest(`/api/customer/service-centers${query ? `?${query}` : ''}`);
  return data.centers || [];
}

export async function listFavorites() {
  return apiRequest('/api/customer/favorites');
}

export async function addFavorite(centerId) {
  return apiRequest(`/api/customer/favorites/${encodeURIComponent(centerId)}`, {
    method: 'POST',
  });
}

export async function removeFavorite(centerId) {
  return apiRequest(`/api/customer/favorites/${encodeURIComponent(centerId)}`, {
    method: 'DELETE',
  });
}

export async function getCenterSlots(centerId, date, packageId = '') {
  const params = new URLSearchParams();
  if (date) params.set('date', date);
  if (packageId) params.set('packageId', packageId);
  const data = await apiRequest(
    `/api/customer/service-centers/${encodeURIComponent(centerId)}/slots?${params.toString()}`
  );
  return data.slots || [];
}

export function sortCenters(centers = [], sortBy = 'rating') {
  const list = [...centers];
  if (sortBy === 'name') {
    return list.sort((a, b) => String(a.name || '').localeCompare(String(b.name || '')));
  }
  if (sortBy === 'availability') {
    return list.sort((a, b) => {
      const aAvail = a.isAvailable !== false ? 1 : 0;
      const bAvail = b.isAvailable !== false ? 1 : 0;
      if (bAvail !== aAvail) return bAvail - aAvail;
      return Number(b.rating || 0) - Number(a.rating || 0);
    });
  }
  return list.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
}

export function filterCentersLocally(centers, filters = {}) {
  const q = String(filters.q || '').trim().toLowerCase();
  const loc = String(filters.location || '').trim().toLowerCase();
  const type = String(filters.serviceType || 'All').toLowerCase();
  const minRating = Number(filters.minRating || 0);
  const availableOnly = Boolean(filters.availableOnly);

  return (centers || []).filter((center) => {
    const city = String(center.address?.city || '').toLowerCase();
    const state = String(center.address?.state || '').toLowerCase();
    const name = String(center.name || '').toLowerCase();
    const desc = String(center.description || '').toLowerCase();

    if (q && !name.includes(q) && !desc.includes(q) && !city.includes(q)) return false;
    if (loc && !city.includes(loc) && !state.includes(loc)) return false;
    if (minRating > 0 && Number(center.rating || 0) < minRating) return false;
    if (availableOnly && center.isAvailable === false) return false;
    if (type !== 'all') {
      const hasTag = (center.services || []).some((s) =>
        String(s.name || s.category || s).toLowerCase().includes(type)
      );
      if (!hasTag && !desc.includes(type)) return false;
    }
    return true;
  });
}
