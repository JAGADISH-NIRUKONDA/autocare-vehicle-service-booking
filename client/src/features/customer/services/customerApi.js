const getCustomerHeaders = () => {
  const headers = { 'Content-Type': 'application/json' };
  if (typeof window !== 'undefined') {
    const customerId = window.localStorage.getItem('autocare_customer_id') || 'demo-customer-1';
    headers['x-customer-id'] = customerId;
    headers['x-user-role'] = 'customer';
  }
  return headers;
};

export async function apiRequest(path, options = {}) {
  const response = await fetch(path, {
    credentials: 'include',
    ...options,
    headers: {
      ...getCustomerHeaders(),
      ...(options.headers || {}),
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(payload.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }
  return payload;
}
