import { useEffect, useState } from 'react'
import { ArrowRight, CalendarDays, Car, CheckCircle, ClipboardList, Clock, Flag, RefreshCw, Search, Wrench } from 'lucide-react'
import { motion, MotionConfig } from 'framer-motion'
import { AccessError, day, loadJobs, selectJobs, statuses } from './jobs'

const base = import.meta.env.VITE_API_URL ?? (import.meta.env.DEV ? 'http://localhost:5000' : '')
const initial = { search: '', priority: '', date: '', status: statuses[0], sort: 'priority' }
const field = 'rounded-lg border border-slate-300 bg-white p-2.5 text-sm min-w-0'
const button = 'inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60'
const panel = 'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm'
const badges = {
  Assigned: 'bg-blue-50 text-blue-800',
  'In Progress': 'bg-amber-50 text-amber-900',
  Completed: 'bg-emerald-50 text-emerald-800'
}

export function JobCard({ job, detail }) {
  return <motion.article initial={{ y: 5 }} animate={{ y: 0 }} className={panel + ' flex flex-col gap-4 break-words'}>
    <div className="flex items-start justify-between gap-3">
      <span className="min-w-0 font-mono text-sm text-slate-600">#{job.booking}</span>
      <span className={'shrink-0 rounded-full px-3 py-1 text-xs font-semibold ' + (badges[job.status] ?? 'bg-slate-100')}>{job.status}</span>
    </div>
    <div className="flex items-center gap-3">
      <Car className="shrink-0 text-blue-700" />
      <div className="min-w-0"><h2 className="text-xl font-bold">{job.vehicle || 'Vehicle unavailable'}</h2>
        <p className="text-sm text-slate-600">{job.registration || 'Registration unavailable'}</p></div>
    </div>
    <div className="grid grid-cols-[auto_1fr] items-center gap-3 text-sm">
      <Wrench size={17}/><span>{job.service || 'Service unavailable'}</span>
      <CalendarDays size={17}/><span>{job.date ? new Date(job.time).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'Schedule unavailable'}</span>
    </div>
    <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
      <span className="flex items-center gap-2 text-sm font-medium"><Flag size={16}/> {job.priority} priority</span>
      {!detail && <a className="flex items-center gap-2 text-sm font-semibold text-blue-700 hover:underline" href={'/mechanic/jobs/' + encodeURIComponent(job.id)}>View Details <ArrowRight size={16}/></a>}
    </div>
  </motion.article>
}

function JobList({ jobs }) {
  const [filters, set] = useState(initial)
  const bind = name => ({ value: filters[name], onChange: e => set({ ...filters, [name]: e.target.value }) })
  const visible = selectJobs(jobs, filters)
  const [today] = useState(() => day(new Date()))
  const counts = [
    ['Total assigned jobs', jobs.length, ClipboardList],
    ["Today's jobs", jobs.filter(j => j.date === today).length, CalendarDays],
    ['Pending jobs', jobs.filter(j => ['Assigned', 'In Progress'].includes(j.status)).length, Clock],
    ['Completed jobs', jobs.filter(j => j.status === 'Completed').length, CheckCircle]
  ]
  return <>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {counts.map(([label, count, Icon]) => <div key={label} className={panel}>
        <div className="flex items-center justify-between text-2xl font-bold">{count}<Icon className="text-blue-600"/></div>
        <p className="mt-2 text-sm text-slate-600">{label}</p>
      </div>)}
    </div>
    {!jobs.length ? <p role="status" className={panel}>No jobs assigned yet.</p> : <>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto]">
        <label className={field + ' flex items-center gap-2 focus-within:ring-2'}>
          <Search size={18}/><input type="search" aria-label="Search jobs" placeholder="Booking ID or vehicle name" className="w-full min-w-0 outline-none" {...bind('search')}/>
        </label>
        <select aria-label="Priority" className={field} {...bind('priority')}>
          <option value="">All priorities</option>
          {[...new Set(jobs.map(j => j.priority))].map(p => <option key={p}>{p}</option>)}
        </select>
        <input aria-label="Scheduled date" type="date" className={field} {...bind('date')}/>
        <select aria-label="Sort jobs" className={field} {...bind('sort')}>
          <option value="priority">Priority first</option><option value="time">Earliest appointment</option>
        </select>
      </div>
      <div className="flex flex-wrap gap-2">
        {statuses.map(status => <button key={status} aria-pressed={filters.status === status}
          className="rounded-full px-3 py-2 text-sm font-medium hover:bg-blue-100 aria-pressed:bg-blue-700 aria-pressed:text-white"
          onClick={() => set({ ...filters, status })}>{status}</button>)}
        <button className="ml-auto text-sm text-blue-700 hover:underline" onClick={() => set(initial)}>Clear filters</button>
      </div>
      {visible.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map(job => <JobCard key={job.id} job={job}/>)}
      </div> : <p role="status" className={panel}>No jobs match these filters.</p>}
    </>}
  </>
}

export default function MyJobs({ id }) {
  const [revision, refresh] = useState(0)
  const [{ jobs, error }, update] = useState({})
  const loading = !jobs && !error
  useEffect(() => {
    const controller = new AbortController()
    loadJobs(base, id, controller.signal).then(result => {
      if (!controller.signal.aborted) update({ jobs: result })
    }).catch(err => {
      if (!controller.signal.aborted) update({ error: err instanceof AccessError ? err.message : 'Unable to load jobs. Check your connection and refresh.' })
    })
    return () => controller.abort()
  }, [id, revision])
  return <MotionConfig reducedMotion="user">
    <main className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-8">
        {id && <a href="/mechanic/jobs" className="text-blue-700">← My Jobs</a>}
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div><p className="mb-1 text-sm font-semibold text-blue-700">AutoCare360 / Mechanic</p>
            <h1 className="text-3xl font-bold tracking-tight">{id ? 'Job Details' : 'My Jobs'}</h1></div>
          <button className={button} disabled={loading} onClick={() => { update({}); refresh(n => n + 1) }}>
            <RefreshCw size={16} className={loading ? 'motion-safe:animate-spin' : ''}/> Refresh
          </button>
        </header>
        {loading && <p role="status">Loading jobs…</p>}
        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-red-800">{error}</p>}
        {jobs && (id ? <JobCard job={jobs[0]} detail/> : <JobList jobs={jobs}/>)}
      </div>
    </main>
  </MotionConfig>
}
