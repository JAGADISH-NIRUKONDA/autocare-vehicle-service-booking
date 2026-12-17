import test from 'node:test';
import assert from 'node:assert/strict';
import { listPayments, getReceipt, getSpendingAnalytics, formatReceiptText } from './paymentService.js';

test('paymentService fetches payments, analytics, and receipts with credentials and formats receipt text', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    assert.equal(opts.credentials, 'include');
    if (url === '/api/customer/analytics') {
      return Response.json({ analytics: { totalSpent: 140, totalSaved: 20, monthlySpend: [] } });
    }
    if (url === '/api/customer/payments') {
      return Response.json({
        payments: [{ bookingId: 'b1', paymentState: 'paid', transactionReference: 'TXN-1', amount: 65 }],
      });
    }
    if (url === '/api/customer/payments/b1/receipt') {
      return Response.json({
        receipt: {
          receiptNumber: 'RCP-0001',
          transactionReference: 'TXN-1',
          paymentState: 'paid',
          centerName: 'Apex Care',
          vehicleLabel: '2022 Toyota Camry',
          serviceName: 'Full Wash',
          scheduledDate: '2026-12-17',
          amount: 65,
        },
      });
    }
    return Response.json({}, { status: 404 });
  });

  const payments = await listPayments();
  assert.equal(payments.length, 1);
  assert.equal(payments[0].transactionReference, 'TXN-1');

  const analytics = await getSpendingAnalytics();
  assert.equal(analytics.totalSpent, 140);
  assert.equal(analytics.totalSaved, 20);

  const receipt = await getReceipt('b1');
  const txt = formatReceiptText(receipt);
  assert.ok(txt.includes('RCP-0001'));
  assert.ok(txt.includes('TXN-1'));
  assert.ok(txt.includes('$65.00'));
});
