import { describe, it, before, after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import app from '../src/app.js';
import ServiceCenter from '../src/models/ServiceCenter.js';

const JWT_SECRET = process.env.JWT_SECRET || 'autocare-dev-secret';

const base64UrlEncode = (obj) =>
  Buffer.from(JSON.stringify(obj))
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

const signTestToken = (payload) => {
  const header = base64UrlEncode({ alg: 'HS256', typ: 'JWT' });
  const body = base64UrlEncode({
    ...payload,
    exp: Math.floor(Date.now() / 1000) + 3600,
  });
  const sig = crypto
    .createHmac('sha256', JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
  return `${header}.${body}.${sig}`;
};

const validPayload = {
  name: 'Apex AutoCare Hub',
  description: 'Full-service car wash and periodic maintenance center',
  address: {
    street: '42 MG Road',
    city: 'Bengaluru',
    state: 'Karnataka',
    postalCode: '560001',
    country: 'India',
  },
  contact: {
    phone: '+91-9876543210',
    email: 'contact@apexautocare.in',
  },
  verificationDocuments: [
    {
      type: 'GST_CERTIFICATE',
      reference: 'https://docs.example.com/gst-12345.pdf',
      label: 'GST Registration',
    },
  ],
};

describe('Owner Onboarding & Center Profile API', () => {
  let server;
  let baseUrl;
  const ownerId = new mongoose.Types.ObjectId().toString();
  const ownerToken = signTestToken({ sub: ownerId, role: 'owner' });
  const customerToken = signTestToken({
    sub: new mongoose.Types.ObjectId().toString(),
    role: 'customer',
  });

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve, reject) => {
      server.close((err) => (err ? reject(err) : resolve()));
    });
  });

  afterEach((t) => {
    t.mock.restoreAll();
  });

  it('creates a service center with pending approval status on valid submission', async (t) => {
    t.mock.method(ServiceCenter, 'findOne', async () => null);
    t.mock.method(ServiceCenter, 'create', async (doc) => ({
      _id: new mongoose.Types.ObjectId(),
      ...doc,
    }));

    const res = await fetch(`${baseUrl}/api/owner/onboarding`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        ...validPayload,
        approvalStatus: 'approved', // Attempted self-approval should be ignored
      }),
    });

    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.message, 'Service center onboarding submitted');
    assert.equal(data.center.name, validPayload.name);
    assert.equal(data.center.owner, ownerId);
    assert.equal(data.center.approvalStatus, 'pending');
  });

  it('returns the logged-in owner center profile on GET /api/owner/center', async (t) => {
    const mockCenter = {
      _id: new mongoose.Types.ObjectId().toString(),
      owner: ownerId,
      ...validPayload,
      approvalStatus: 'pending',
    };
    t.mock.method(ServiceCenter, 'findOne', async (query) => {
      assert.equal(query.owner, ownerId);
      return mockCenter;
    });

    const res = await fetch(`${baseUrl}/api/owner/center`, {
      headers: {
        Authorization: `Bearer ${ownerToken}`,
      },
    });

    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.center.name, validPayload.name);
    assert.equal(data.center.approvalStatus, 'pending');
  });

  it('returns 400 on validation failure', async () => {
    const res = await fetch(`${baseUrl}/api/owner/onboarding`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify({
        name: 'A',
        address: {},
        contact: { email: 'not-an-email' },
        verificationDocuments: [],
      }),
    });

    assert.equal(res.status, 400);
    const data = await res.json();
    assert.equal(data.message, 'Validation failed');
    assert.ok(Array.isArray(data.errors) && data.errors.length > 0);
  });

  it('returns 401 when unauthenticated and 403 when user is not an owner', async () => {
    const unauthPost = await fetch(`${baseUrl}/api/owner/onboarding`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(validPayload),
    });
    assert.equal(unauthPost.status, 401);

    const unauthGet = await fetch(`${baseUrl}/api/owner/center`);
    assert.equal(unauthGet.status, 401);

    const forbiddenPost = await fetch(`${baseUrl}/api/owner/onboarding`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${customerToken}`,
      },
      body: JSON.stringify(validPayload),
    });
    assert.equal(forbiddenPost.status, 403);

    const forbiddenGet = await fetch(`${baseUrl}/api/owner/center`, {
      headers: {
        Authorization: `Bearer ${customerToken}`,
      },
    });
    assert.equal(forbiddenGet.status, 403);
  });

  it('returns 409 on duplicate onboarding submission', async (t) => {
    t.mock.method(ServiceCenter, 'findOne', async () => ({
      _id: new mongoose.Types.ObjectId(),
      owner: ownerId,
      name: validPayload.name,
      approvalStatus: 'pending',
    }));

    const res = await fetch(`${baseUrl}/api/owner/onboarding`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${ownerToken}`,
      },
      body: JSON.stringify(validPayload),
    });

    assert.equal(res.status, 409);
    const data = await res.json();
    assert.equal(data.message, 'Owner has already onboarded a service center');
  });
});
