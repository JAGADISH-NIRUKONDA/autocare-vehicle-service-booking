import { apiRequest } from './customerApi.js';

export const MAX_VEHICLE_YEAR = new Date().getFullYear() + 1;

export function validateVehicleForm(values) {
  const errors = {};
  const make = String(values.make || '').trim();
  const model = String(values.model || '').trim();
  const yearNum = Number(values.year);
  const registrationNumber = String(values.registrationNumber || '').trim().toUpperCase();
  const photoUrl = String(values.photoUrl || '').trim();
  const mileage = values.mileage === '' || values.mileage === undefined ? 0 : Number(values.mileage);
  const nextServiceDueDate = String(values.nextServiceDueDate || '').trim();

  if (!make) errors.make = 'Make is required.';
  if (!model) errors.model = 'Model is required.';
  if (!Number.isInteger(yearNum) || yearNum < 1900 || yearNum > MAX_VEHICLE_YEAR) {
    errors.year = `Enter a valid year between 1900 and ${MAX_VEHICLE_YEAR}.`;
  }
  if (!registrationNumber) errors.registrationNumber = 'Registration number is required.';
  if (photoUrl && !/^https?:\/\/.+/i.test(photoUrl)) {
    errors.photoUrl = 'Photo URL must start with http:// or https://.';
  }
  if (!Number.isFinite(mileage) || mileage < 0) {
    errors.mileage = 'Mileage must be 0 or greater.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    payload: { make, model, year: yearNum, registrationNumber, photoUrl, mileage, nextServiceDueDate },
  };
}

export const listVehicles = async () => {
  const data = await apiRequest('/api/customer/vehicles');
  return data.vehicles || [];
};

export const getVehicleReminders = async () => {
  const data = await apiRequest('/api/customer/vehicles/reminders');
  return data.reminders || [];
};

export const getVehicleServiceHistory = async (id) => {
  return apiRequest(`/api/customer/vehicles/${encodeURIComponent(id)}/history`);
};

export const formatVehicleHistoryCsv = ({ vehicle, bookings }) => {
  const header = 'Date,Time,Service,Status,Amount';
  const rows = (bookings || []).map((b) =>
    [
      b.scheduledDate || '',
      b.timeSlot || '',
      `"${String(b.serviceName || '').replace(/"/g, '""')}"`,
      b.status || '',
      Number(b.priceEstimate || 0).toFixed(2),
    ].join(',')
  );
  return [`# ${vehicle.year} ${vehicle.make} ${vehicle.model} (${vehicle.registrationNumber})`, header, ...rows].join('\n');
};

export const getMaintenanceBadge = (nextServiceDueDate, todayStr = new Date().toISOString().slice(0, 10)) => {
  if (!nextServiceDueDate) return null;
  const dueMs = new Date(nextServiceDueDate).getTime();
  const todayMs = new Date(todayStr).getTime();
  if (Number.isNaN(dueMs)) return null;
  const days = Math.round((dueMs - todayMs) / 86400000);
  if (days < 0) return { label: `Overdue (${Math.abs(days)}d)`, tone: 'overdue' };
  if (days <= 14) return { label: `Due in ${days}d`, tone: 'due_soon' };
  return { label: `Due ${nextServiceDueDate}`, tone: 'ok' };
};

export const createVehicle = async (payload) => {
  const data = await apiRequest('/api/customer/vehicles', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return data.vehicle;
};

export const updateVehicle = async (id, payload) => {
  const data = await apiRequest(`/api/customer/vehicles/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  return data.vehicle;
};

export const deleteVehicle = async (id) => {
  return apiRequest(`/api/customer/vehicles/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
};
