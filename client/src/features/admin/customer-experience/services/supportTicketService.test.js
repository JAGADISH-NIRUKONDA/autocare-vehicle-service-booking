import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fetchSupportTickets,
  assignSupportTicket,
  updateSupportTicketMeta,
  addSupportTicketReply,
} from './supportTicketService.js';

test('supportTicketService calls ticket list, assignment, meta, and reply endpoints with credentials', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    calls.push({ url, method: opts.method || 'GET', credentials: opts.credentials });
    if (url.startsWith('/api/admin/support-tickets?')) {
      return Response.json({ tickets: [{ _id: 't1', subject: 'Help' }], summary: { total: 1 } });
    }
    if (url.endsWith('/assign')) {
      return Response.json({ ticket: { _id: 't1', assignedAgent: { id: 'a1', name: 'Meera' } } });
    }
    if (url.endsWith('/messages')) {
      return Response.json({ ticket: { _id: 't1', messages: [{ message: 'Hi' }] } }, { status: 201 });
    }
    return Response.json({ ticket: { _id: 't1', status: 'resolved' } });
  });

  assert.equal((await fetchSupportTickets({ status: 'open' })).tickets.length, 1);
  assert.equal((await assignSupportTicket('t1', { id: 'a1', name: 'Meera' })).ticket.assignedAgent.name, 'Meera');
  assert.equal((await updateSupportTicketMeta('t1', { status: 'resolved' })).ticket.status, 'resolved');
  assert.equal((await addSupportTicketReply('t1', { message: 'Hi' })).ticket.messages.length, 1);
  assert.ok(calls.every((c) => c.credentials === 'include'));
});
