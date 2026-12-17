import test from 'node:test';
import assert from 'node:assert/strict';
import {
  listMyTickets,
  createMyTicket,
  replyToMyTicket,
  listMyComplaints,
  createMyComplaint,
} from './supportPortalService.js';

test('supportPortalService calls customer ticket and complaint endpoints with credentials', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    calls.push({ url, credentials: opts.credentials });
    if (url === '/api/customer/support-tickets' && (!opts.method || opts.method === 'GET')) {
      return Response.json({ tickets: [{ _id: 't1', subject: 'Help' }] });
    }
    if (url === '/api/customer/support-tickets' && opts.method === 'POST') {
      return Response.json({ ticket: { _id: 't2', subject: 'New' } }, { status: 201 });
    }
    if (url.endsWith('/messages')) {
      return Response.json({ ticket: { _id: 't1', messages: [{ message: 'Hi' }] } }, { status: 201 });
    }
    if (url === '/api/customer/complaints' && (!opts.method || opts.method === 'GET')) {
      return Response.json({ complaints: [{ _id: 'c1', title: 'Late' }] });
    }
    if (url === '/api/customer/complaints' && opts.method === 'POST') {
      return Response.json({ complaint: { _id: 'c2', title: 'Damage' } }, { status: 201 });
    }
    return Response.json({});
  });

  assert.equal((await listMyTickets()).length, 1);
  assert.equal((await createMyTicket({ subject: 'New', message: 'Hi' }))._id, 't2');
  assert.equal((await replyToMyTicket('t1', 'Hi')).messages.length, 1);
  assert.equal((await listMyComplaints()).length, 1);
  assert.equal((await createMyComplaint({ title: 'Damage', description: 'Scratch' }))._id, 'c2');
  assert.ok(calls.every((c) => c.credentials === 'include'));
});
