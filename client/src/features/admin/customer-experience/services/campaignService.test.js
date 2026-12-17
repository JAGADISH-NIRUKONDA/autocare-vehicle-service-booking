import test from 'node:test';
import assert from 'node:assert/strict';
import {
  fetchCampaigns,
  createCampaign,
  updateCampaignStatus,
  fetchCampaignReport,
} from './campaignService.js';

test('campaignService calls campaigns list, create, status, and report endpoints with credentials', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    calls.push({ url, credentials: opts.credentials });
    if (url.startsWith('/api/admin/campaigns?')) {
      return Response.json({ campaigns: [{ _id: 'cmp1', title: 'Spring' }], summary: { total: 1 } });
    }
    if (url === '/api/admin/campaigns' && opts.method === 'POST') {
      return Response.json({ campaign: { _id: 'cmp2', title: 'Summer' } }, { status: 201 });
    }
    if (url.endsWith('/status')) {
      return Response.json({ campaign: { _id: 'cmp1', status: 'paused' } });
    }
    if (url.endsWith('/report')) {
      return Response.json({ report: { campaignId: 'cmp1', deliveryRate: 98.5 } });
    }
    return Response.json({});
  });

  assert.equal((await fetchCampaigns({ status: 'active' })).campaigns.length, 1);
  assert.equal((await createCampaign({ title: 'Summer' })).campaign._id, 'cmp2');
  assert.equal((await updateCampaignStatus('cmp1', 'paused')).campaign.status, 'paused');
  assert.equal((await fetchCampaignReport('cmp1')).report.deliveryRate, 98.5);
  assert.ok(calls.every((c) => c.credentials === 'include'));
});
