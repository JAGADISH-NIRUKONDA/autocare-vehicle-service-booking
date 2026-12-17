import { apiRequest } from './customerApi.js';

export async function listPayments() {
  const data = await apiRequest('/api/customer/payments');
  return data.payments || [];
}

export async function getReceipt(bookingId) {
  const data = await apiRequest(`/api/customer/payments/${encodeURIComponent(bookingId)}/receipt`);
  return data.receipt;
}

export async function getSpendingAnalytics() {
  const data = await apiRequest('/api/customer/analytics');
  return data.analytics;
}

export async function payBooking(bookingId, method = 'card') {
  return apiRequest(`/api/customer/payments/${encodeURIComponent(bookingId)}/pay`, {
    method: 'POST',
    body: JSON.stringify({ method }),
  });
}

export function formatReceiptText(receipt) {
  return [
    'AUTOCARE SERVICE RECEIPT',
    '========================',
    `Receipt No: ${receipt.receiptNumber}`,
    `Transaction Ref: ${receipt.transactionReference}`,
    `Payment State: ${String(receipt.paymentState || '').toUpperCase()}`,
    `Service Center: ${receipt.centerName}`,
    `Vehicle: ${receipt.vehicleLabel}${receipt.registrationNumber ? ` (${receipt.registrationNumber})` : ''}`,
    `Service: ${receipt.serviceName}`,
    `Scheduled Date: ${receipt.scheduledDate}`,
    `Total Amount: $${Number(receipt.amount || 0).toFixed(2)}`,
    `Issued At: ${receipt.issuedAt ? new Date(receipt.issuedAt).toLocaleString() : 'N/A'}`,
  ].join('\n');
}
