export const statuses = ['All Jobs', 'Assigned', 'In Progress', 'Completed']
const key = value => String(value).toLowerCase().replace(/[_ -]/g, '')
const rank = { urgent: 0, high: 1, medium: 2, normal: 2, low: 3 }

export function day(date) {
  return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
    .map(n => String(n).padStart(2, '0')).join('-')
}

function normalize(job) {
  const id = job._id ?? job.id ?? job.bookingId
  if (!id) throw new Error('Missing job ID')
  const time = new Date(job.scheduledAt ?? job.scheduledDateTime ??
    (job.scheduledTime ? job.scheduledDate + 'T' + job.scheduledTime : job.scheduledDate))
  const vehicle = job.vehicle
  return {
    id, booking: String(job.bookingId ?? id),
    vehicle: vehicle?.name ?? job.vehicleName ?? (typeof vehicle === 'string' ? vehicle :
      [vehicle?.make, vehicle?.model].filter(Boolean).join(' ')),
    registration: vehicle?.registrationNumber ?? job.registrationNumber,
    service: job.service?.name ?? job.serviceName ?? job.requestedService ??
      (typeof job.service === 'string' ? job.service : null),
    priority: job.priority || 'Unspecified',
    status: statuses.slice(1).find(s => key(s) === key(job.status)) ?? (job.status || 'Unknown'),
    time: Number.isFinite(+time) ? +time : Infinity,
    date: Number.isFinite(+time) ? day(time) : ''
  }
}

export class AccessError extends Error {}

export async function loadJobs(base, id, signal) {
  const response = await fetch(base + '/api/mechanic/jobs' + (id ? '/' + encodeURIComponent(id) : ''), {
    credentials: 'include', cache: 'no-store', signal, headers: { Accept: 'application/json' }
  })
  if (response.status === 401) throw new AccessError('Please sign in to see your jobs.')
  if (response.status === 403) throw new AccessError('You do not have access to these jobs.')
  if (!response.ok) throw new Error('Jobs unavailable')
  const body = await response.json()
  const data = body.data ?? body
  return (id ? [data.job ?? data] : data.jobs ?? data).map(normalize)
}

export function selectJobs(jobs, { search, priority, date, status, sort }) {
  const query = search.trim().toLowerCase()
  const byPriority = job => rank[key(job.priority)] ?? 4
  return jobs.filter(j =>
    (!status || status === statuses[0] || j.status === status) &&
    (!date || j.date === date) && (!priority || j.priority === priority) &&
    [j.booking, j.vehicle].some(value => value.toLowerCase().includes(query))
  ).sort((a, b) => {
    const order = byPriority(a) - byPriority(b)
    const time = a.time - b.time
    return sort === 'time' ? time || order : order || time
  })
}
