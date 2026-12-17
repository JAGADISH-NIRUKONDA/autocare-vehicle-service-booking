import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeConversionRate,
  createAdminCampaignController,
} from '../controllers/adminCampaignController.js';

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

test('computeConversionRate computes percentage conversion safely', () => {
  assert.equal(computeConversionRate({ delivered: 200, redeemed: 25 }), 12.5);
  assert.equal(computeConversionRate({ delivered: 0, redeemed: 0 }), 0);
});

test('adminCampaignController handles campaign creation, targeting, scheduling, status lifecycle, and delivery reports', async () => {
  const store = [];
  const FakeCampaign = {
    find: (filter) => ({
      sort: () => ({
        lean: async () =>
          store.filter((c) => {
            if (filter.status && c.status !== filter.status) return false;
            if (filter.audienceSegment && c.audienceSegment !== filter.audienceSegment) return false;
            return true;
          }),
      }),
    }),
    findOne: ({ _id }) => {
      const found = store.find((c) => c._id === _id) || null;
      return {
        lean: async () => found,
        then: (resolve) => resolve(found),
      };
    },
    create: async (doc) => {
      const created = {
        _id: `cmp-${store.length + 1}`,
        ...doc,
        async save() {
          return this;
        },
        toObject() {
          return this;
        },
      };
      store.push(created);
      return created;
    },
  };

  const ctrl = createAdminCampaignController({
    CampaignModel: FakeCampaign,
    ProfileModel: { countDocuments: async () => 150 },
  });

  // Invalid discount > 100% -> 400
  const badRes = mockRes();
  await ctrl.createCampaign(
    { body: { title: 'Bad Promo', discountType: 'percentage', discountValue: 120 } },
    badRes
  );
  assert.equal(badRes.statusCode, 400);

  // Scheduled campaign
  const schedRes = mockRes();
  await ctrl.createCampaign(
    {
      body: {
        title: 'Monsoon Wash Offer',
        audienceSegment: 'frequent_bookers',
        promoCode: 'rain20',
        discountType: 'percentage',
        discountValue: 20,
        scheduledFor: '2027-07-01T08:00:00Z',
      },
      user: { id: 'admin-1' },
    },
    schedRes
  );
  assert.equal(schedRes.statusCode, 201);
  assert.equal(schedRes.body.campaign.status, 'scheduled');
  assert.equal(schedRes.body.campaign.promoCode, 'RAIN20');
  assert.equal(schedRes.body.campaign.targetCount, 150);

  // Activate scheduled campaign -> populates sent/delivered
  const activateRes = mockRes();
  await ctrl.updateCampaignStatus(
    { params: { id: schedRes.body.campaign._id }, body: { status: 'active' } },
    activateRes
  );
  assert.equal(activateRes.statusCode, 200);
  assert.equal(activateRes.body.campaign.metrics.delivered, 150);

  // Delivery report
  const reportRes = mockRes();
  await ctrl.getCampaignReport({ params: { id: schedRes.body.campaign._id } }, reportRes);
  assert.equal(reportRes.statusCode, 200);
  assert.equal(reportRes.body.report.deliveryRate, 100);

  // List
  const listRes = mockRes();
  await ctrl.listCampaigns({ query: { audience: 'frequent_bookers' } }, listRes);
  assert.equal(listRes.statusCode, 200);
  assert.equal(listRes.body.campaigns.length, 1);
});
