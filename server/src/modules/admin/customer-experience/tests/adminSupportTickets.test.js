import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeResponseMinutes,
  createAdminSupportTicketController,
} from '../controllers/adminSupportTicketController.js';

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

test('computeResponseMinutes calculates SLA first response time accurately', () => {
  const mins = computeResponseMinutes({
    createdAt: '2026-12-17T09:00:00Z',
    firstResponseAt: '2026-12-17T09:24:00Z',
  });
  assert.equal(mins, 24);
  assert.equal(computeResponseMinutes({ createdAt: '2026-12-17T09:00:00Z' }), null);
});

test('adminSupportTicketController handles listing, assignment, status/priority, and replies', async () => {
  const tickets = [
    {
      _id: 't1',
      ticketNumber: 'TKT-1001',
      customerName: 'Asha Rao',
      subject: 'Invoice mismatch',
      priority: 'high',
      status: 'open',
      assignedAgent: { id: '', name: '' },
      attachments: [{ name: 'receipt.pdf', url: 'https://example.com/receipt.pdf', mimeType: 'application/pdf' }],
      messages: [],
      createdAt: new Date(Date.now() - 15 * 60000).toISOString(),
      firstResponseAt: null,
      async save() {
        return this;
      },
      toObject() {
        return this;
      },
    },
  ];

  const FakeTicket = {
    find: (filter) => ({
      sort: () => ({
        lean: async () =>
          tickets.filter((t) => {
            if (filter.status && t.status !== filter.status) return false;
            if (filter.priority && t.priority !== filter.priority) return false;
            return true;
          }),
      }),
    }),
    findOne: ({ _id }) => {
      const found = tickets.find((t) => t._id === _id) || null;
      return {
        lean: async () => found,
        then: (resolve) => resolve(found),
      };
    },
    create: async (doc) => {
      const created = { _id: `t${tickets.length + 1}`, ...doc, createdAt: new Date().toISOString() };
      tickets.push(created);
      return created;
    },
  };

  const ctrl = createAdminSupportTicketController(FakeTicket);

  const listRes = mockRes();
  await ctrl.listTickets({ query: { priority: 'high' } }, listRes);
  assert.equal(listRes.statusCode, 200);
  assert.equal(listRes.body.tickets.length, 1);

  const assignRes = mockRes();
  await ctrl.assignTicket(
    { params: { id: 't1' }, body: { agentId: 'ag-1', agentName: 'Meera Nair' } },
    assignRes
  );
  assert.equal(assignRes.statusCode, 200);
  assert.equal(assignRes.body.ticket.assignedAgent.name, 'Meera Nair');
  assert.equal(assignRes.body.ticket.status, 'in_progress');

  const replyRes = mockRes();
  await ctrl.addTicketReply(
    { params: { id: 't1' }, body: { senderRole: 'agent', senderName: 'Meera Nair', message: 'Checked billing!' } },
    replyRes
  );
  assert.equal(replyRes.statusCode, 201);
  assert.ok(replyRes.body.ticket.firstResponseAt);
  assert.ok(replyRes.body.ticket.responseTimeMinutes >= 0);

  const metaRes = mockRes();
  await ctrl.updateTicketMeta(
    { params: { id: 't1' }, body: { status: 'resolved', priority: 'medium' } },
    metaRes
  );
  assert.equal(metaRes.statusCode, 200);
  assert.equal(metaRes.body.ticket.status, 'resolved');
  assert.equal(metaRes.body.ticket.priority, 'medium');
});
