export const DEFAULT_CUSTOMER_ID = 'demo-customer-1';

export function getActiveCustomerId() {
  if (typeof window === 'undefined') return DEFAULT_CUSTOMER_ID;
  return window.localStorage.getItem('autocare_customer_id') || DEFAULT_CUSTOMER_ID;
}

export function setActiveCustomerId(customerId) {
  const normalized = String(customerId || '').trim();
  if (!normalized) throw new Error('Customer ID or email is required.');
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('autocare_customer_id', normalized);
  }
  return normalized;
}

export function resetCustomerSession() {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('autocare_customer_id');
  }
  return DEFAULT_CUSTOMER_ID;
}
