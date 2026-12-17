import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fetchComplaints,
  assignComplaint,
  escalateComplaint,
  resolveComplaint,
} from './complaintService.js';

test('complaintService interacts with list, assign, escalate, and resolve APIs with credentials', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    calls.push({ url, credentials: opts.credentials });
    if (url.startsWith('/api/admin/complaints?')) {
      return Response.json({ complaints: [{ _id: 'c1', status: 'open' }], summary: { total: 1 } });
    }
    if (url.endsWith('/assign')) {
      return Response.json({ complaint: { _id: 'c1', status: 'investigating' } });
    }
    if (url.endsWith('/escalate')) {
      return Response.json({ complaint: { _id: 'c1', status: 'escalated', escalationLevel: 1 } });
    }
    if (url.endsWith('/resolve')) {
      return Response.json({ complaint: { _id: 'c1', status: 'resolved' } });
    }
    return Response.json({});
  });

  assert.equal((await fetchComplaints({ status: 'open' })).complaints.length, 1);
  assert.equal((await assignComplaint('c1', { id: 'a1', name: 'Meera' })).complaint.status, 'investigating');
  assert.equal((await escalateComplaint('c1', { escalatedTo: 'Lead', reason: 'Urgent' })).complaint.status, 'escalated');
  assert.equal((await resolveComplaint('c1', { resolutionNotes: 'Credited' })).complaint.status, 'resolved');
  assert.ok(calls.every((c) => c.credentials === 'include'));
});
