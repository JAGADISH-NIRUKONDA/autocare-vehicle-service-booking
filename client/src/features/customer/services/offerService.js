import { apiRequest } from './customerApi.js';

export async function listActiveOffers() {
  const data = await apiRequest('/api/customer/offers');
  return data.offers || [];
}

export async function validatePromoCode(promoCode, amount) {
  return apiRequest('/api/customer/offers/validate', {
    method: 'POST',
    body: JSON.stringify({ promoCode, amount }),
  });
}
