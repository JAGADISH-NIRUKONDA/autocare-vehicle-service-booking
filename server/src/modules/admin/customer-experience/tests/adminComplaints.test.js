import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdminComplaintController } from '../controllers/adminComplaintController.js';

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

test('adminComplaintController covers filtering, assignment, escalation, resolution notes, and status history', async () => {
  const store = [
    {
      _id: 'cmp-1',
      complaintNumber: 'CMP-1001',
      customerName: 'Vikram Sen',
      centerName: 'Apex Car Wash',
      category: 'Damage Claim',
      title: 'Scratch noticed after wash',
      priority: 'medium',
      status: 'open',
      escalationLevel: 0,
      statusHistory: [],
      async save() {
        return this;
      },
    },
  ];

  const FakeComplaint = {
    find: (filter) => ({
      sort: () => ({
        lean: async () =>
          store.filter((c) => {
            if (filter.status && c.status !== filter.status) return false;
            if (filter.priority && c.priority !== filter.priority) return false;
            return true;
          }),
      }),
    }),
    findOne: async ({ _id }) => store.find((c) => c._id === _id) || null,
    create: async (doc) => {
      const created = { _id: `cmp-${store.length + 1}`, ...doc };
      store.push(created);
      return created;
    },
  };

  const ctrl = createAdminComplaintController(FakeComplaint);

  const listRes = mockRes();
  await ctrl.listComplaints({ query: { status: 'open' } }, listRes);
  assert.equal(listRes.statusCode, 200);
  assert.equal(listRes.body.complaints.length, 1);

  const assignRes = mockRes();
  await ctrl.assignComplaint(
    { params: { id: 'cmp-1' }, body: { assigneeId: 'ag-1', assigneeName: 'Meera Nair' }, user: { id: 'a1' } },
    assignRes
  );
  assert.equal(assignRes.statusCode, 200);
  assert.equal(assignRes.body.complaint.status, 'investigating');

  const escRes = mockRes();
  await ctrl.escalateComplaint(
    {
      params: { id: 'cmp-1' },
      body: { escalatedTo: 'Regional Manager', reason: 'Customer requested inspection report' },
      user: { id: 'a1' },
    },
    escRes
  );
  assert.equal(escRes.statusCode, 200);
  assert.equal(escRes.body.complaint.status, 'escalated');
  assert.equal(escRes.body.complaint.escalationLevel, 1);
  assert.equal(escRes.body.complaint.priority, 'high');

  const resolveRes = mockRes();
  await ctrl.resolveComplaint(
    {
      params: { id: 'cmp-1' },
      body: { resolutionNotes: 'Approved complimentary detailing credit.' },
      user: { id: 'a1' },
    },
    resolveRes
  );
  assert.equal(resolveRes.statusCode, 200);
  assert.equal(resolveRes.body.complaint.status, 'resolved');
  assert.equal(resolveRes.body.complaint.statusHistory.length, 3);

  // Cannot escalate a resolved complaint -> 409
  const badEsc = mockRes();
  await ctrl.escalateComplaint(
    { params: { id: 'cmp-1' }, body: { reason: 'Retry' }, user: { id: 'a1' } },
    badEsc
  );
  assert.equal(badEsc.statusCode, 409);
});
