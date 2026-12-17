import test from 'node:test';
import assert from 'node:assert/strict';
import AuditLog from '../models/AuditLog.js';
import {
  listAuditLogs,
  getAuditLogById,
  exportAuditLogsCsv,
} from '../controllers/adminAuditLogController.js';
import { requireAuth, requireRole } from '../../../../../middleware/authMiddleware.js';

function createMockRes() {
  return {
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
  };
}

test('requireAuth rejects unauthenticated request with 401', () => {
  const req = { headers: {} };
  const res = createMockRes();
  requireAuth(req, res, () => {});
  assert.equal(res.statusCode, 401);
});

test('requireRole rejects non-admin user with 403', () => {
  const req = { user: { id: 'u1', role: 'customer' } };
  const res = createMockRes();
  requireRole('admin')(req, res, () => {});
  assert.equal(res.statusCode, 403);
});

test('listAuditLogs returns 200 with empty data and pagination on empty DB', async () => {
  const origFind = AuditLog.find;
  const origCount = AuditLog.countDocuments;

  AuditLog.find = () => ({
    select: () => ({
      sort: () => ({
        skip: () => ({
          limit: () => ({
            lean: async () => [],
          }),
        }),
      }),
    }),
  });
  AuditLog.countDocuments = async () => 0;

  try {
    const req = { query: {} };
    const res = createMockRes();
    await listAuditLogs(req, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.body, {
      success: true,
      data: [],
      pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
    });
  } finally {
    AuditLog.find = origFind;
    AuditLog.countDocuments = origCount;
  }
});

test('listAuditLogs returns 400 for invalid pagination or date parameters', async () => {
  const resBadPage = createMockRes();
  await listAuditLogs({ query: { page: '0' } }, resBadPage);
  assert.equal(resBadPage.statusCode, 400);

  const resBadLimit = createMockRes();
  await listAuditLogs({ query: { limit: '500' } }, resBadLimit);
  assert.equal(resBadLimit.statusCode, 400);

  const resBadDate = createMockRes();
  await listAuditLogs({ query: { dateFrom: '2026-99-01' } }, resBadDate);
  assert.equal(resBadDate.statusCode, 400);

  const resInverted = createMockRes();
  await listAuditLogs(
    { query: { dateFrom: '2026-12-10', dateTo: '2026-12-01' } },
    resInverted
  );
  assert.equal(resInverted.statusCode, 400);
});

test('listAuditLogs returns 500 when database query fails', async () => {
  const origFind = AuditLog.find;
  AuditLog.find = () => {
    throw new Error('DB error');
  };

  try {
    const res = createMockRes();
    await listAuditLogs({ query: {} }, res);
    assert.equal(res.statusCode, 500);
    assert.deepEqual(res.body, { message: 'Failed to load audit logs' });
  } finally {
    AuditLog.find = origFind;
  }
});

test('getAuditLogById redacts sensitive metadata fields', async () => {
  const origFindById = AuditLog.findById;
  AuditLog.findById = () => ({
    select: () => ({
      lean: async () => ({
        _id: 'log1',
        actorId: 'admin1',
        action: 'update_settings',
        category: 'governance',
        metadata: { password: 'secret', before: { fee: 10 }, after: { fee: 15 } },
      }),
    }),
  });

  try {
    const res = createMockRes();
    await getAuditLogById({ params: { id: 'log1' } }, res);
    assert.equal(res.statusCode, 200);
    assert.equal(res.body.data.metadata.password, '[REDACTED]');
    assert.deepEqual(res.body.data.metadata.after, { fee: 15 });
  } finally {
    AuditLog.findById = origFindById;
  }
});

test('exportAuditLogsCsv escapes formula injection and sets CSV headers', async () => {
  const origFind = AuditLog.find;
  AuditLog.find = () => ({
    select: () => ({
      sort: () => ({
        limit: () => ({
          lean: async () => [
            {
              actorId: '=CMD()',
              actorRole: 'admin',
              actorEmail: 'admin@autocare.test',
              action: 'approve',
              category: 'governance',
              targetType: 'ServiceCenter',
              targetId: 'sc1',
              createdAt: new Date('2026-12-17T10:00:00.000Z'),
            },
          ],
        }),
      }),
    }),
  });

  try {
    const headers = {};
    const res = {
      statusCode: 200,
      body: '',
      setHeader(k, v) {
        headers[k] = v;
      },
      status(code) {
        this.statusCode = code;
        return this;
      },
      send(payload) {
        this.body = payload;
        return this;
      },
    };

    await exportAuditLogsCsv({ query: {} }, res);
    assert.equal(res.statusCode, 200);
    assert.match(headers['Content-Type'], /text\/csv/);
    assert.match(headers['Content-Disposition'], /autocare-audit-logs-/);
    assert.ok(res.body.includes(`"'=CMD()"`));
  } finally {
    AuditLog.find = origFind;
  }
});
