import { apiRequest } from './customerApi.js';

export const BOOKING_TABS = [
  { key: 'all', label: 'All' },
  { key: 'upcoming', label: 'Upcoming' },
  { key: 'pending', label: 'Pending' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'in_progress', label: 'In Progress' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
];

export const canCancelBooking = (status) => status === 'pending' || status === 'confirmed';
export const canRescheduleBooking = (status) => status === 'pending' || status === 'confirmed';

export function filterBookings(bookings = [], { search = '', vehicleId = 'all' } = {}) {
  const q = String(search || '').trim().toLowerCase();
  return bookings.filter((b) => {
    const bVehId = String(b.vehicleId?._id || b.vehicleId || '');
    if (vehicleId && vehicleId !== 'all' && bVehId !== vehicleId) return false;
    if (!q) return true;
    const text = [
      b.serviceName,
      b.centerId?.name,
      b.vehicleId?.make,
      b.vehicleId?.model,
      b.vehicleId?.registrationNumber,
      b.promoCode,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();
    return text.includes(q);
  });
}

export async function createBooking(draft) {
  const data = await apiRequest('/api/bookings', {
    method: 'POST',
    body: JSON.stringify({
      vehicleId: draft.vehicleId,
      centerId: draft.centerId,
      packageId: draft.packageId || 'standard',
      serviceName: draft.serviceName,
      priceEstimate: draft.priceEstimate,
      promoCode: draft.promoCode || '',
      scheduledDate: draft.scheduledDate,
      timeSlot: draft.timeSlot,
      serviceMode: draft.serviceMode || 'drop_off',
      pickupAddress: draft.serviceMode === 'pickup_dropoff' ? draft.pickupAddress : undefined,
      notes: draft.notes || '',
    }),
  });
  return data.booking;
}

export async function listBookings(status = 'all') {
  const query = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
  const data = await apiRequest(`/api/customer/bookings${query}`);
  return data.bookings || [];
}

export async function cancelBooking(id, reason = '') {
  const data = await apiRequest(`/api/customer/bookings/${encodeURIComponent(id)}/cancel`, {
    method: 'PATCH',
    body: JSON.stringify({ reason }),
  });
  return data.booking;
}

export async function rescheduleBooking(id, { scheduledDate, timeSlot }) {
  const data = await apiRequest(`/api/customer/bookings/${encodeURIComponent(id)}/reschedule`, {
    method: 'PATCH',
    body: JSON.stringify({ scheduledDate, timeSlot }),
  });
  return data.booking;
}
