import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fetchOperationalNotifications,
  createNotificationTemplate,
  sendOperationalNotification,
  retryOperationalNotification,
} from './notificationDashboardService.js';

test('notificationDashboardService calls list, templates, send, and retry endpoints with credentials', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    calls.push({ url, credentials: opts.credentials });
    if (url.startsWith('/api/admin/notifications?')) {
      return Response.json({ notifications: [{ _id: 'n1', deliveryStatus: 'failed' }], summary: { failed: 1 } });
    }
    if (url.endsWith('/templates')) {
      return Response.json({ template: { _id: 'tpl1', name: 'Alert' } }, { status: 201 });
    }
    if (url.endsWith('/send')) {
      return Response.json({ notification: { _id: 'n2', deliveryStatus: 'scheduled' } }, { status: 201 });
    }
    if (url.endsWith('/retry')) {
      return Response.json({ notification: { _id: 'n1', deliveryStatus: 'delivered', retryCount: 1 } });
    }
    return Response.json({});
  });

  assert.equal((await fetchOperationalNotifications({ status: 'failed' })).notifications.length, 1);
  assert.equal((await createNotificationTemplate({ name: 'Alert', subject: 'S', body: 'B' })).template._id, 'tpl1');
  assert.equal((await sendOperationalNotification({ title: 'T', body: 'B', recipientIds: ['u1'] })).notification.deliveryStatus, 'scheduled');
  assert.equal((await retryOperationalNotification('n1')).notification.retryCount, 1);
  assert.ok(calls.every((c) => c.credentials === 'include'));
});
