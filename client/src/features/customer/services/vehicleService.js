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
