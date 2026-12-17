import test from 'node:test'
import assert from 'node:assert/strict'
import { AccessError, loadJobs, selectJobs } from './jobs.js'

test('credentialed list, combined filters and priority/time ordering', async t => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, '/api/mechanic/jobs')
    assert.equal(options.credentials, 'include')
    return Response.json({ jobs: ['Low','High','High'].map((priority, i) => ({
      bookingId: 'B' + i, vehicle: { name: 'Car' + i }, status: 'IN_PROGRESS',
      priority, scheduledAt: '2026-12-17T' + [10,12,11][i] + ':00'
    })) })
  })
  const jobs = await loadJobs('')
  const ids = filters => selectJobs(jobs, { search: '', ...filters }).map(j => j.id)
  assert.deepEqual(ids({}), ['B2','B1','B0'])
  assert.deepEqual(ids({ sort: 'time' }), ['B0','B2','B1'])
  assert.deepEqual(ids({ search: ' car1 ', date: '2026-12-17', priority: 'High', status: 'In Progress' }), ['B1'])
  assert.deepEqual(ids({ search: 'b0' }), ['B0'])
  for (const filters of [{ status: 'Completed' }, { date: '2026-12-18' }, { priority: 'Medium' }])
    assert.deepEqual(ids(filters), [])
})

test('empty assignments and encoded detail link', async t => {
  t.mock.method(globalThis, 'fetch', async url => {
    if (url === '/api/mechanic/jobs') return Response.json([])
    assert.equal(url, '/api/mechanic/jobs/a%2Fb')
    return Response.json({ job: { id: 'a/b' } })
  })
  assert.deepEqual(await loadJobs(''), [])
  assert.equal((await loadJobs('', 'a/b'))[0].id, 'a/b')
})

for (const status of [401, 403]) test('rejects ' + status + ' responses', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response(null, { status }))
  for (const id of [undefined, 'abc']) await assert.rejects(loadJobs('', id), AccessError)
})
