import { apiRequest } from './customerApi.js';

export async function createBooking(draft) {
  const data = await apiRequest('/api/bookings', {
    method: 'POST',
    body: JSON.stringify({
      vehicleId: draft.vehicleId,
      centerId: draft.centerId,
      packageId: draft.packageId || 'standard',
      serviceName: draft.serviceName,
      priceEstimate: draft.priceEstimate,
      scheduledDate: draft.scheduledDate,
      timeSlot: draft.timeSlot,
      notes: draft.notes || '',
    }),
  });
  return data.booking;
}
