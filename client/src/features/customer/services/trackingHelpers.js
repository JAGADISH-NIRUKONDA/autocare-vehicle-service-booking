import { apiRequest } from './customerApi.js';

export const TRACKING_STAGES = [
  { key: 'pending', label: 'Requested' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'in_progress', label: 'In Service' },
  { key: 'completed', label: 'Completed' },
];

export function getTrackingProgress(status) {
  if (status === 'cancelled') {
    return { stageIndex: -1, percent: 0, cancelled: true };
  }
  const idx = TRACKING_STAGES.findIndex((s) => s.key === status);
  const safeIdx = idx === -1 ? 0 : idx;
  return {
    stageIndex: safeIdx,
    percent: ((safeIdx + 1) / TRACKING_STAGES.length) * 100,
    cancelled: false,
  };
}

export function sortStatusTimeline(booking) {
  const history = Array.isArray(booking?.statusHistory) ? [...booking.statusHistory] : [];
  if (history.length === 0 && booking) {
    return [
      {
        status: booking.status || 'pending',
        note: 'Booking recorded.',
        updatedBy: 'system',
        timestamp: booking.createdAt || new Date().toISOString(),
      },
    ];
  }
  return history.sort(
    (a, b) => new Date(a.timestamp || 0).getTime() - new Date(b.timestamp || 0).getTime()
  );
}

export function shouldAutoPoll(status) {
  return status === 'pending' || status === 'confirmed' || status === 'in_progress';
}

export async function getBookingById(id) {
  const data = await apiRequest(`/api/customer/bookings/${encodeURIComponent(id)}`);
  return data.booking;
}
