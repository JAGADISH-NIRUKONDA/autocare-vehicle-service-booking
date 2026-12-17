import test from 'node:test';
import assert from 'node:assert/strict';
import { createCustomerSupportController } from '../src/controllers/customerSupportController.js';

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

test('customerSupportController scopes tickets and complaints to authenticated customerId', async () => {
  const tickets = [];
  const complaints = [];

  const ctrl = createCustomerSupportController({
    ProfileModel: {
      findOne: () => ({ lean: async () => ({ userId: 'cust-1', fullName: 'Asha Rao', email: 'asha@example.com' }) }),
    },
    TicketModel: {
      find: (f) => ({
        sort: () => ({ lean: async () => tickets.filter((t) => t.customerId === f.customerId) }),
      }),
      findOne: async (f) =>
        tickets.find((t) => t._id === f._id && t.customerId === f.customerId) || null,
      create: async (doc) => {
        const created = {
          _id: `t${tickets.length + 1}`,
          ...doc,
          async save() {
            return this;
          },
        };
        tickets.push(created);
        return created;
      },
    },
    ComplaintModel: {
      find: (f) => ({
        sort: () => ({ lean: async () => complaints.filter((c) => c.customerId === f.customerId) }),
      }),
      create: async (doc) => {
        const created = { _id: `c${complaints.length + 1}`, ...doc };
        complaints.push(created);
        return created;
      },
    },
  });

  const tRes = mockRes();
  await ctrl.createMyTicket(
    { customerId: 'cust-1', body: { subject: 'Payment pending', message: 'Need receipt' } },
    tRes
  );
  assert.equal(tRes.statusCode, 201);
  assert.equal(tRes.body.ticket.customerName, 'Asha Rao');

  // Ownership check: cust-2 cannot reply to cust-1's ticket
  const deniedReply = mockRes();
  await ctrl.replyToMyTicket(
    { customerId: 'cust-2', params: { id: tRes.body.ticket._id }, body: { message: 'Hijack' } },
    deniedReply
  );
  assert.equal(deniedReply.statusCode, 404);

  // Valid customer reply
  const okReply = mockRes();
  await ctrl.replyToMyTicket(
    { customerId: 'cust-1', params: { id: tRes.body.ticket._id }, body: { message: 'Following up' } },
    okReply
  );
  assert.equal(okReply.statusCode, 201);
  assert.equal(okReply.body.ticket.messages.length, 2);

  // Create complaint
  const cmpRes = mockRes();
  await ctrl.createMyComplaint(
    { customerId: 'cust-1', body: { title: 'Delay', description: 'Started 1h late', centerName: 'Apex' } },
    cmpRes
  );
  assert.equal(cmpRes.statusCode, 201);
  assert.equal(cmpRes.body.complaint.status, 'open');
});
