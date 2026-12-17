import { apiRequest } from './customerApi.js';

export async function getCustomerProfile() {
  const data = await apiRequest('/api/customer/profile');
  return data.profile;
}

export async function updateCustomerProfile(payload) {
  const data = await apiRequest('/api/customer/profile', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return data.profile;
}

export async function listReviews() {
  const data = await apiRequest('/api/customer/reviews');
  return data.reviews || [];
}

export async function submitReview({ bookingId, rating, comment }) {
  const data = await apiRequest('/api/customer/reviews', {
    method: 'POST',
    body: JSON.stringify({ bookingId, rating, comment }),
  });
  return data.review;
}

export async function listNotifications() {
  const data = await apiRequest('/api/customer/notifications');
  return data.notifications || [];
}

export function computeCustomerOverviewStats({ bookings = [], vehicles = [] } = {}) {
  let upcomingCount = 0;
  let completedCount = 0;
  let totalSpent = 0;

  for (const b of bookings) {
    if (['pending', 'confirmed', 'in_progress'].includes(b.status)) upcomingCount += 1;
    if (b.status === 'completed') completedCount += 1;
    if (b.status !== 'cancelled') totalSpent += Number(b.priceEstimate || 0);
  }

  return {
    upcomingCount,
    completedCount,
    vehicleCount: vehicles.length,
    totalSpent: Math.round(totalSpent * 100) / 100,
  };
}
