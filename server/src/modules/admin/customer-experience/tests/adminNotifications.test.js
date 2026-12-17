import test from 'node:test';
import assert from 'node:assert/strict';
import { createAdminNotificationController } from '../controllers/adminNotificationController.js';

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

test('adminNotificationController manages templates, targeted send, scheduling, delivery tracking, and retries', async () => {
  const templates = [];
  const notifications = [];

  const ctrl = createAdminNotificationController({
    TemplateModel: {
      find: () => ({ sort: () => ({ lean: async () => templates }) }),
      create: async (doc) => {
        const created = { _id: `tpl-${templates.length + 1}`, ...doc };
        templates.push(created);
        return created;
      },
    },
    NotificationModel: {
      find: (filter) => ({
        sort: () => ({
          lean: async () =>
            notifications.filter((n) => {
              if (filter.deliveryStatus && n.deliveryStatus !== filter.deliveryStatus) return false;
              if (filter.channel && n.channel !== filter.channel) return false;
              return true;
            }),
        }),
      }),
      findOne: async ({ _id }) => notifications.find((n) => n._id === _id) || null,
      create: async (doc) => {
        const created = {
          _id: `ntf-${notifications.length + 1}`,
          retryCount: 0,
          ...doc,
          async save() {
            return this;
          },
        };
        notifications.push(created);
        return created;
      },
    },
  });

  // 1. Create template
  const tplRes = mockRes();
  await ctrl.createTemplate(
    {
      body: {
        name: 'Slot Reminder',
        channel: 'sms',
        subject: 'Service Tomorrow',
        body: 'Your AutoCare appointment is tomorrow.',
      },
      user: { id: 'admin-1' },
    },
    tplRes
  );
  assert.equal(tplRes.statusCode, 201);

  // 2. Schedule future notification
  const schedRes = mockRes();
  await ctrl.sendNotification(
    {
      body: {
        title: 'Upcoming Service',
        body: 'Reminder for your car wash',
        channel: 'email',
        recipientIds: ['cust-1', 'cust-2'],
        scheduledFor: '2027-06-01T09:00:00Z',
      },
      user: { id: 'admin-1' },
    },
    schedRes
  );
  assert.equal(schedRes.statusCode, 201);
  assert.equal(schedRes.body.notification.deliveryStatus, 'scheduled');

  // 3. Simulated failure -> retry workflow
  const failRes = mockRes();
  await ctrl.sendNotification(
    {
      body: {
        title: 'Urgent Alert',
        body: 'Bay change update',
        channel: 'sms',
        recipientIds: ['cust-3'],
        simulateFailure: true,
      },
      user: { id: 'admin-1' },
    },
    failRes
  );
  assert.equal(failRes.body.notification.deliveryStatus, 'failed');

  const retryRes = mockRes();
  await ctrl.retryFailedNotification({ params: { id: failRes.body.notification._id } }, retryRes);
  assert.equal(retryRes.statusCode, 200);
  assert.equal(retryRes.body.notification.deliveryStatus, 'delivered');
  assert.equal(retryRes.body.notification.retryCount, 1);

  // Retrying non-failed notification -> 409
  const badRetry = mockRes();
  await ctrl.retryFailedNotification({ params: { id: failRes.body.notification._id } }, badRetry);
  assert.equal(badRetry.statusCode, 409);

  const listRes = mockRes();
  await ctrl.listNotifications({ query: {} }, listRes);
  assert.equal(listRes.statusCode, 200);
  assert.equal(listRes.body.notifications.length, 2);
});
