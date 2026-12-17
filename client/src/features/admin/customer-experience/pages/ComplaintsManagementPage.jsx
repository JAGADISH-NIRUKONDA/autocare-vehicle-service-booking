import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  MessageSquareWarning,
  AlertOctagon,
  CheckCircle2,
  ArrowUpRight,
  Search,
  Plus,
  X,
  Clock,
} from 'lucide-react';
import AdminPageContainer from '../../components/AdminPageContainer.jsx';
import AdminPageTitle from '../../components/AdminPageTitle.jsx';
import AdminKpiCard from '../../components/AdminKpiCard.jsx';
import AdminLoadingState from '../../components/AdminLoadingState.jsx';
import AdminEmptyState from '../../components/AdminEmptyState.jsx';
import {
  COMPLAINT_CATEGORIES,
  COMPLAINT_HANDLERS,
  fetchComplaints,
  createComplaint,
  assignComplaint,
  updateComplaintMeta,
  escalateComplaint,
  resolveComplaint,
} from '../services/complaintService.js';

const PRIORITY_STYLE = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-blue-50 text-[#1769D2]',
  high: 'bg-amber-50 text-amber-700',
  critical: 'bg-rose-50 text-rose-700',
};

export default function ComplaintsManagementPage() {
  const prefersReduced = useReducedMotion();
  const [filters, setFilters] = useState({ q: '', status: 'all', priority: 'all', category: 'all' });
  const [complaints, setComplaints] = useState([]);
  const [summary, setSummary] = useState({ total: 0, open: 0, escalated: 0, resolved: 0, critical: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [escalationForm, setEscalationForm] = useState({ escalatedTo: 'Senior CX Lead', reason: '' });
  const [resolutionNotes, setResolutionNotes] = useState('');
  const [actionError, setActionError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [newComplaint, setNewComplaint] = useState({
    customerName: '',
    centerName: '',
    category: COMPLAINT_CATEGORIES[0],
    priority: 'medium',
    title: '',
    description: '',
  });

  const loadComplaints = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchComplaints(activeFilters);
      setComplaints(data.complaints || []);
      setSummary(data.summary || { total: 0, open: 0, escalated: 0, resolved: 0, critical: 0 });
    } catch (err) {
      setError(err.message || 'Unable to load complaints.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadComplaints(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncUpdated = (updated) => {
    setSelected(updated);
    setComplaints((prev) => prev.map((c) => (c._id === updated._id ? updated : c)));
    setActionError('');
  };

  const handleAssign = async (handlerId) => {
    const handler = COMPLAINT_HANDLERS.find((h) => h.id === handlerId);
    if (!handler || !selected) return;
    try {
      const res = await assignComplaint(selected._id, handler);
      syncUpdated(res.complaint);
    } catch (err) {
      setActionError(err.message || 'Assignment failed.');
    }
  };

  const handlePriorityChange = async (priority) => {
    if (!selected) return;
    try {
      const res = await updateComplaintMeta(selected._id, { priority });
      syncUpdated(res.complaint);
    } catch (err) {
      setActionError(err.message || 'Update failed.');
    }
  };

  const handleEscalate = async (e) => {
    e.preventDefault();
    if (!selected) return;
    try {
      const res = await escalateComplaint(selected._id, escalationForm);
      syncUpdated(res.complaint);
      setEscalationForm({ escalatedTo: 'Senior CX Lead', reason: '' });
    } catch (err) {
      setActionError(err.message || 'Escalation failed.');
    }
  };

  const handleResolve = async (e) => {
    e.preventDefault();
    if (!selected) return;
    try {
      const res = await resolveComplaint(selected._id, { resolutionNotes });
      syncUpdated(res.complaint);
      setResolutionNotes('');
    } catch (err) {
      setActionError(err.message || 'Resolution failed.');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const res = await createComplaint(newComplaint);
    setComplaints((prev) => [res.complaint, ...prev]);
    setCreateOpen(false);
    setNewComplaint({
      customerName: '',
      centerName: '',
      category: COMPLAINT_CATEGORIES[0],
      priority: 'medium',
      title: '',
      description: '',
    });
  };

  return (
    <AdminPageContainer>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <AdminPageTitle
          title="Complaints Management"
          subtitle="Assign complaints, manage priority, run escalations, record resolution notes, and audit status history."
        />
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1358B3] shrink-0"
        >
          <Plus className="h-4 w-4" /> Log Complaint
        </button>
      </div>

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="space-y-6"
      >
        {/* KPI Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AdminKpiCard title="Open Complaints" value={summary.open} icon={<MessageSquareWarning className="h-5 w-5" />} />
          <AdminKpiCard title="Escalated" value={summary.escalated} icon={<ArrowUpRight className="h-5 w-5" />} />
          <AdminKpiCard title="Critical Priority" value={summary.critical} icon={<AlertOctagon className="h-5 w-5" />} />
          <AdminKpiCard title="Resolved" value={summary.resolved} icon={<CheckCircle2 className="h-5 w-5" />} />
        </div>

        {/* Filters */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadComplaints(filters);
          }}
          className="rounded-xl border bg-white p-4 flex flex-wrap gap-3 items-center"
          style={{ borderColor: 'var(--admin-color-border)' }}
        >
          <div className="relative flex-1 min-w-[200px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.q}
              onChange={(e) => setFilters((p) => ({ ...p, q: e.target.value }))}
              placeholder="Search complaint #, title, customer, or center..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <select
            value={filters.status}
            onChange={(e) => {
              const next = { ...filters, status: e.target.value };
              setFilters(next);
              loadComplaints(next);
            }}
            aria-label="Filter by status"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="investigating">Investigating</option>
            <option value="escalated">Escalated</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
          <select
            value={filters.priority}
            onChange={(e) => {
              const next = { ...filters, priority: e.target.value };
              setFilters(next);
              loadComplaints(next);
            }}
            aria-label="Filter by priority"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <button
            type="submit"
            className="rounded-lg bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1358B3]"
          >
            Apply
          </button>
        </form>

        {loading && <AdminLoadingState message="Loading complaints..." />}
        {!loading && error && (
          <div className="rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-700">
            {error}
          </div>
        )}
        {!loading && !error && complaints.length === 0 && (
          <AdminEmptyState
            title="No complaints match your filters"
            description="Logged customer complaints, escalations, and resolutions appear here."
          />
        )}

        {!loading && !error && complaints.length > 0 && (
          <div
            className="rounded-xl border bg-white overflow-hidden"
            style={{ borderColor: 'var(--admin-color-border)' }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Complaint</th>
                    <th className="px-5 py-3 font-semibold">Customer / Center</th>
                    <th className="px-5 py-3 font-semibold">Assignee</th>
                    <th className="px-5 py-3 font-semibold">Priority</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {complaints.map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#10233F]">{c.title}</p>
                        <p className="text-xs text-slate-500 font-mono">
                          {c.complaintNumber} • {c.category}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-700">
                        <p className="font-medium">{c.customerName}</p>
                        <p className="text-slate-500">{c.centerName || '—'}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        {c.assignedTo?.name || <span className="text-slate-400">Unassigned</span>}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            PRIORITY_STYLE[c.priority] || PRIORITY_STYLE.medium
                          }`}
                        >
                          {c.priority}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold capitalize text-[#10233F]">
                        {c.status}
                        {c.escalationLevel > 0 ? ` (L${c.escalationLevel})` : ''}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelected(c);
                            setActionError('');
                            setResolutionNotes(c.resolutionNotes || '');
                          }}
                          className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1769D2] hover:bg-blue-100"
                        >
                          Manage
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </motion.div>

      {/* Complaint Workflow Drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#10233F]/40"
          role="dialog"
          aria-modal="true"
          aria-label="Manage complaint"
        >
          <div className="w-full max-w-xl bg-white h-full shadow-2xl p-6 overflow-y-auto space-y-5">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-mono text-[#1769D2]">{selected.complaintNumber}</span>
                <h2 className="text-lg font-bold text-[#10233F]">{selected.title}</h2>
                <p className="text-xs text-slate-500">
                  {selected.customerName} • {selected.category}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close drawer"
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {selected.description && (
              <p className="text-sm text-slate-700 bg-slate-50 rounded-xl p-3.5">
                {selected.description}
              </p>
            )}

            {actionError && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2 text-xs text-rose-700">
                {actionError}
              </div>
            )}

            {/* Assignment & Priority */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 rounded-xl p-3.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Assign Handler
                </label>
                <select
                  value={selected.assignedTo?.id || ''}
                  onChange={(e) => handleAssign(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="">Unassigned</option>
                  {COMPLAINT_HANDLERS.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                  Priority
                </label>
                <select
                  value={selected.priority}
                  onChange={(e) => handlePriorityChange(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            {/* Escalation Workflow */}
            {selected.status !== 'resolved' && selected.status !== 'closed' && (
              <form onSubmit={handleEscalate} className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 space-y-2.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Escalate Complaint (Level {selected.escalationLevel || 0}/3)
                </h3>
                <input
                  type="text"
                  value={escalationForm.escalatedTo}
                  onChange={(e) => setEscalationForm((p) => ({ ...p, escalatedTo: e.target.value }))}
                  placeholder="Escalate to (e.g. Regional Manager)"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                />
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={escalationForm.reason}
                    onChange={(e) => setEscalationForm((p) => ({ ...p, reason: e.target.value }))}
                    placeholder="Reason for escalation..."
                    className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700"
                  >
                    Escalate
                  </button>
                </div>
              </form>
            )}

            {/* Resolution Notes */}
            <form onSubmit={handleResolve} className="rounded-xl border border-slate-200 p-4 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#10233F]">
                Resolution Notes
              </h3>
              <textarea
                rows={2}
                required
                value={resolutionNotes}
                onChange={(e) => setResolutionNotes(e.target.value)}
                placeholder="Document final resolution, customer compensation, or corrective action..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
              />
              <button
                type="submit"
                className="rounded-lg bg-emerald-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Mark Resolved
              </button>
            </form>

            {/* Complaint Status History */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Status History
              </h3>
              <ol className="relative border-l-2 border-blue-100 ml-2.5 space-y-3">
                {(selected.statusHistory || []).map((ev, i) => (
                  <li key={ev._id || i} className="pl-4 relative">
                    <span className="absolute -left-[6px] top-1 h-2.5 w-2.5 rounded-full bg-[#1769D2]" />
                    <p className="text-xs font-semibold capitalize text-[#10233F]">{ev.status}</p>
                    <p className="text-xs text-slate-600">{ev.note}</p>
                    <p className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {ev.timestamp ? new Date(ev.timestamp).toLocaleString() : 'Recorded'}
                    </p>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* Create Complaint Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10233F]/50"
          role="dialog"
          aria-modal="true"
        >
          <form onSubmit={handleCreate} className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#10233F]">Log Complaint</h2>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Customer Name"
              value={newComplaint.customerName}
              onChange={(e) => setNewComplaint((p) => ({ ...p, customerName: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Service Center Name"
              value={newComplaint.centerName}
              onChange={(e) => setNewComplaint((p) => ({ ...p, centerName: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Complaint Title"
              value={newComplaint.title}
              onChange={(e) => setNewComplaint((p) => ({ ...p, title: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={newComplaint.category}
                onChange={(e) => setNewComplaint((p) => ({ ...p, category: e.target.value }))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {COMPLAINT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <select
                value={newComplaint.priority}
                onChange={(e) => setNewComplaint((p) => ({ ...p, priority: e.target.value }))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>
            </div>
            <textarea
              rows={3}
              placeholder="Complaint details..."
              value={newComplaint.description}
              onChange={(e) => setNewComplaint((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg px-4 py-2 text-sm text-slate-600"
              >
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white">
                Create Complaint
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminPageContainer>
  );
}
