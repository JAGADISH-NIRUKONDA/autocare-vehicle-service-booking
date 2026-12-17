import test from 'node:test';
import assert from 'node:assert/strict';
import {
  searchServiceCenters,
  filterCentersLocally,
  listFavorites,
  addFavorite,
  removeFavorite,
  getCenterSlots,
  sortCenters,
} from './discoveryService.js';

test('searchServiceCenters builds query params and uses credentials', async (t) => {
  let requestedUrl = '';
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    requestedUrl = url;
    assert.equal(opts.credentials, 'include');
    return Response.json({ centers: [{ _id: 'c1', name: 'BlueWave Wash' }] });
  });

  const centers = await searchServiceCenters({
    q: 'Wash',
    location: 'Austin',
    serviceType: 'Car Wash',
    minRating: 4,
    availableOnly: true,
  });

  assert.equal(centers.length, 1);
  assert.ok(requestedUrl.includes('q=Wash'));
  assert.ok(requestedUrl.includes('location=Austin'));
  assert.ok(requestedUrl.includes('serviceType=Car+Wash'));
  assert.ok(requestedUrl.includes('minRating=4'));
  assert.ok(requestedUrl.includes('availableOnly=true'));
});

test('filterCentersLocally filters by location, rating, availability, and service type', () => {
  const list = [
    {
      _id: '1',
      name: 'Sparkle Wash',
      description: 'Car Wash & wax',
      address: { city: 'Austin', state: 'TX' },
      rating: 4.7,
      isAvailable: true,
      services: ['Car Wash'],
    },
    {
      _id: '2',
      name: 'Pro Brakes',
      description: 'Brake & Tire center',
      address: { city: 'Dallas', state: 'TX' },
      rating: 3.9,
      isAvailable: false,
      services: ['Brake & Tire'],
    },
  ];

  assert.equal(filterCentersLocally(list, { location: 'austin', minRating: 4.5 }).length, 1);
  assert.equal(filterCentersLocally(list, { availableOnly: true }).length, 1);
  assert.equal(filterCentersLocally(list, { serviceType: 'Brake & Tire' }).length, 1);
});

test('favorites service lists, adds, and removes favorite centers with credentials', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    assert.equal(opts.credentials, 'include');
    if (url === '/api/customer/favorites') {
      return Response.json({ favoriteIds: ['c1'], centers: [{ _id: 'c1', name: 'Apex' }] });
    }
    if (opts.method === 'POST') return Response.json({ favoriteIds: ['c1', 'c2'] });
    if (opts.method === 'DELETE') return Response.json({ favoriteIds: ['c1'] });
    return Response.json({});
  });

  assert.equal((await listFavorites()).centers.length, 1);
  assert.deepEqual((await addFavorite('c2')).favoriteIds, ['c1', 'c2']);
  assert.deepEqual((await removeFavorite('c2')).favoriteIds, ['c1']);
});

test('getCenterSlots fetches live slot availability with credentials', async (t) => {
  t.mock.method(globalThis, 'fetch', async (url, opts) => {
    assert.equal(opts.credentials, 'include');
    assert.ok(url.includes('/api/customer/service-centers/c1/slots?date=2027-02-01'));
    return Response.json({
      slots: [
        { time: '09:00', available: false },
        { time: '10:30', available: true },
      ],
    });
  });

  const slots = await getCenterSlots('c1', '2027-02-01');
  assert.equal(slots[0].available, false);
  assert.equal(slots[1].available, true);
});

test('sortCenters sorts centers by rating, name, and availability', () => {
  const items = [
    { _id: '1', name: 'Zeta Wash', rating: 4.9, isAvailable: false },
    { _id: '2', name: 'Alpha Care', rating: 4.3, isAvailable: true },
  ];
  assert.equal(sortCenters(items, 'rating')[0]._id, '1');
  assert.equal(sortCenters(items, 'name')[0]._id, '2');
  assert.equal(sortCenters(items, 'availability')[0]._id, '2');
});
