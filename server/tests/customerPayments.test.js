import test from 'node:test';
import assert from 'node:assert/strict';
import { createCustomerPaymentController } from '../src/controllers/customerPaymentController.js';

const mockRes = () => ({
  statusCode: 200,
  body: null,
  status(code) {
    this.statusCode = code;
    return this;
  },
  json(payload) {
    this.body = payload;
    return this;
  },
});

test('customer payments and receipts enforce ownership and payment state rules', async () => {
  const bookings = [
    {
      _id: '507f1f77bcf86cd799439011',
      customerId: 'cust-1',
      serviceName: 'Ceramic Detailing',
      priceEstimate: 149,
      scheduledDate: '2026-12-17',
      status: 'completed',
      paymentState: 'paid',
      paymentReference: 'TXN-998811',
      centerId: { name: 'Apex Care' },
      vehicleId: { year: 2023, make: 'Toyota', model: 'Camry', registrationNumber: 'TX100' },
      statusHistory: [],
      async save() {
        return this;
      },
    },
    {
      _id: '507f1f77bcf86cd799439012',
      customerId: 'cust-1',
      serviceName: 'Express Wash',
      priceEstimate: 29,
      scheduledDate: '2026-12-18',
      status: 'pending',
      paymentState: 'unpaid',
      paymentReference: '',
      statusHistory: [],
      async save() {
        return this;
      },
    },
  ];

  const FakeBooking = {
    find: (filter) => ({
      sort: () => ({
        lean: async () => bookings.filter((b) => b.customerId === filter.customerId),
      }),
    }),
    findOne: (filter) => {
      const found =
        bookings.find((b) => b._id === filter._id && b.customerId === filter.customerId) || null;
      return {
        lean: async () => found,
        then: (resolve) => resolve(found),
      };
    },
  };

  const ctrl = createCustomerPaymentController(FakeBooking);

  const listRes = mockRes();
  await ctrl.listPayments({ customerId: 'cust-1' }, listRes);
  assert.equal(listRes.statusCode, 200);
  assert.equal(listRes.body.payments.length, 2);
  assert.equal(listRes.body.payments[0].transactionReference, 'TXN-998811');

  // Unowned receipt -> 404
  const deniedRes = mockRes();
  await ctrl.getReceipt(
    { customerId: 'cust-2', params: { bookingId: '507f1f77bcf86cd799439011' } },
    deniedRes
  );
  assert.equal(deniedRes.statusCode, 404);

  // Unpaid receipt -> 409
  const unpaidRes = mockRes();
  await ctrl.getReceipt(
    { customerId: 'cust-1', params: { bookingId: '507f1f77bcf86cd799439012' } },
    unpaidRes
  );
  assert.equal(unpaidRes.statusCode, 409);

  // Paid receipt -> 200
  const paidRes = mockRes();
  await ctrl.getReceipt(
    { customerId: 'cust-1', params: { bookingId: '507f1f77bcf86cd799439011' } },
    paidRes
  );
  assert.equal(paidRes.statusCode, 200);
  assert.equal(paidRes.body.receipt.transactionReference, 'TXN-998811');
  assert.equal(paidRes.body.receipt.amount, 149);

  // Pay unpaid booking -> 200
  const payRes = mockRes();
  await ctrl.payBooking(
    { customerId: 'cust-1', params: { bookingId: '507f1f77bcf86cd799439012' }, body: { method: 'upi' } },
    payRes
  );
  assert.equal(payRes.statusCode, 200);
  assert.equal(payRes.body.booking.paymentState, 'paid');
  assert.ok(payRes.body.paymentReference.startsWith('TXN-UPI-'));

  // Re-paying already paid booking -> 409
  const repayRes = mockRes();
  await ctrl.payBooking(
    { customerId: 'cust-1', params: { bookingId: '507f1f77bcf86cd799439012' }, body: { method: 'card' } },
    repayRes
  );
  assert.equal(repayRes.statusCode, 409);
});
