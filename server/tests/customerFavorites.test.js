import test from 'node:test';
import assert from 'node:assert/strict';
import { createCustomerFavoriteController } from '../src/controllers/customerFavoriteController.js';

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

test('customerFavoriteController saves approved centers, blocks unapproved centers, lists, and removes', async () => {
  const profiles = [{ userId: 'cust-1', favoriteCenterIds: [] }];
  const centers = [
    { _id: 'c1', name: 'Apex Care', approvalStatus: 'approved' },
    { _id: 'c2', name: 'Pending Garage', approvalStatus: 'pending' },
  ];

  const ctrl = createCustomerFavoriteController({
    ProfileModel: {
      findOne: ({ userId }) => ({
        lean: async () => profiles.find((p) => p.userId === userId) || null,
      }),
      findOneAndUpdate: async (filter, update) => {
        const prof = profiles.find((p) => p.userId === filter.userId);
        if (update.$addToSet) {
          const id = update.$addToSet.favoriteCenterIds;
          if (!prof.favoriteCenterIds.includes(id)) prof.favoriteCenterIds.push(id);
        }
        if (update.$pull) {
          prof.favoriteCenterIds = prof.favoriteCenterIds.filter(
            (id) => id !== update.$pull.favoriteCenterIds
          );
        }
        return prof;
      },
    },
    CenterModel: {
      findOne: (f) => ({
        lean: async () =>
          centers.find((c) => c._id === f._id && c.approvalStatus === f.approvalStatus) || null,
      }),
      find: (f) => ({
        select: () => ({
          lean: async () =>
            centers.filter(
              (c) => f._id.$in.includes(c._id) && c.approvalStatus === f.approvalStatus
            ),
        }),
      }),
    },
  });

  // Unapproved center -> 404
  const badRes = mockRes();
  await ctrl.addFavorite({ customerId: 'cust-1', params: { centerId: 'c2' } }, badRes);
  assert.equal(badRes.statusCode, 404);

  // Add approved favorite
  const addRes = mockRes();
  await ctrl.addFavorite({ customerId: 'cust-1', params: { centerId: 'c1' } }, addRes);
  assert.equal(addRes.statusCode, 200);
  assert.deepEqual(addRes.body.favoriteIds, ['c1']);

  // List favorites
  const listRes = mockRes();
  await ctrl.listFavorites({ customerId: 'cust-1' }, listRes);
  assert.equal(listRes.body.centers.length, 1);

  // Remove favorite
  const rmRes = mockRes();
  await ctrl.removeFavorite({ customerId: 'cust-1', params: { centerId: 'c1' } }, rmRes);
  assert.deepEqual(rmRes.body.favoriteIds, []);
});
