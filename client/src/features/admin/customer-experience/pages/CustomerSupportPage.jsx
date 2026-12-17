import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Headphones,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Search,
  Plus,
  Paperclip,
  Send,
  X,
  UserCheck,
  ExternalLink,
} from 'lucide-react';
import AdminPageContainer from '../../components/AdminPageContainer.jsx';
import AdminPageTitle from '../../components/AdminPageTitle.jsx';
import AdminKpiCard from '../../components/AdminKpiCard.jsx';
import AdminLoadingState from '../../components/AdminLoadingState.jsx';
import AdminEmptyState from '../../components/AdminEmptyState.jsx';
import {
  SUPPORT_AGENTS,
  fetchSupportTickets,
  createSupportTicket,
  assignSupportTicket,
  updateSupportTicketMeta,
  addSupportTicketReply,
} from '../services/supportTicketService.js';

const PRIORITY_STYLE = {
  low: 'bg-slate-100 text-slate-700',
  medium: 'bg-blue-50 text-[#1769D2]',
  high: 'bg-amber-50 text-amber-700',
  urgent: 'bg-rose-50 text-rose-700',
};

export default function CustomerSupportPage() {
  const prefersReduced = useReducedMotion();
  const [filters, setFilters] = useState({ q: '', status: 'all', priority: 'all' });
  const [tickets, setTickets] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    open: 0,
    inProgress: 0,
    urgent: 0,
    avgFirstResponseMinutes: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replyAttachmentUrl, setReplyAttachmentUrl] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [newTicket, setNewTicket] = useState({
    customerName: '',
    customerEmail: '',
    subject: '',
    priority: 'medium',
    message: '',
  });

  const loadTickets = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchSupportTickets(activeFilters);
      setTickets(data.tickets || []);
      setSummary(
        data.summary || { total: 0, open: 0, inProgress: 0, urgent: 0, avgFirstResponseMinutes: 0 }
      );
    } catch (err) {
      setError(err.message || 'Unable to load support tickets.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncUpdatedTicket = (updated) => {
    setSelected(updated);
    setTickets((prev) => prev.map((t) => (t._id === updated._id ? updated : t)));
  };

  const handleAssign = async (agentId) => {
    const agent = SUPPORT_AGENTS.find((a) => a.id === agentId);
    if (!agent || !selected) return;
    const res = await assignSupportTicket(selected._id, agent);
    syncUpdatedTicket(res.ticket);
  };

  const handleMetaUpdate = async (patch) => {
    if (!selected) return;
    const res = await updateSupportTicketMeta(selected._id, patch);
    syncUpdatedTicket(res.ticket);
  };

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!selected || !replyText.trim()) return;
    const attachments = replyAttachmentUrl.trim()
      ? [{ name: 'Attachment', url: replyAttachmentUrl.trim(), mimeType: 'text/uri-list' }]
      : [];
    const res = await addSupportTicketReply(selected._id, {
      senderRole: 'agent',
      senderName: selected.assignedAgent?.name || 'Support Agent',
      message: replyText,
      attachments,
    });
    syncUpdatedTicket(res.ticket);
    setReplyText('');
    setReplyAttachmentUrl('');
  };

  const handleCreateTicket = async (e) => {
    e.preventDefault();
    const res = await createSupportTicket(newTicket);
    setTickets((prev) => [res.ticket, ...prev]);
    setCreateOpen(false);
    setNewTicket({ customerName: '', customerEmail: '', subject: '', priority: 'medium', message: '' });
  };

  return (
    <AdminPageContainer>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <AdminPageTitle
          title="Customer Support"
          subtitle="Manage support tickets, agent assignments, conversation history, attachments, and SLA response times."
        />
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1358B3] shrink-0"
        >
          <Plus className="h-4 w-4" /> Log Ticket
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
          <AdminKpiCard title="Open Tickets" value={summary.open} icon={<Headphones className="h-5 w-5" />} />
          <AdminKpiCard title="In Progress" value={summary.inProgress} icon={<CheckCircle2 className="h-5 w-5" />} />
          <AdminKpiCard title="Urgent Priority" value={summary.urgent} icon={<AlertTriangle className="h-5 w-5" />} />
          <AdminKpiCard
            title="Avg First Response"
            value={`${summary.avgFirstResponseMinutes} min`}
            icon={<Clock className="h-5 w-5" />}
          />
        </div>

        {/* Filters */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadTickets(filters);
          }}
          className="rounded-xl border bg-white p-4 flex flex-wrap gap-3 items-center justify-between"
          style={{ borderColor: 'var(--admin-color-border)' }}
        >
          <div className="relative flex-1 min-w-[220px]">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={filters.q}
              onChange={(e) => setFilters((p) => ({ ...p, q: e.target.value }))}
              placeholder="Search ticket #, subject, customer, or agent..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <select
            value={filters.status}
            onChange={(e) => {
              const next = { ...filters, status: e.target.value };
              setFilters(next);
              loadTickets(next);
            }}
            aria-label="Filter by status"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="waiting_customer">Waiting Customer</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
          <select
            value={filters.priority}
            onChange={(e) => {
              const next = { ...filters, priority: e.target.value };
              setFilters(next);
              loadTickets(next);
            }}
            aria-label="Filter by priority"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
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

        {loading && <AdminLoadingState message="Loading support tickets..." />}
        {!loading && error && (
          <div className="rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-700">
            {error}
          </div>
        )}
        {!loading && !error && tickets.length === 0 && (
          <AdminEmptyState
            title="No support tickets found"
            description="Customer support tickets and agent conversations will appear here."
          />
        )}

        {!loading && !error && tickets.length > 0 && (
          <div
            className="rounded-xl border bg-white overflow-hidden"
            style={{ borderColor: 'var(--admin-color-border)' }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Ticket</th>
                    <th className="px-5 py-3 font-semibold">Customer</th>
                    <th className="px-5 py-3 font-semibold">Assigned Agent</th>
                    <th className="px-5 py-3 font-semibold">Priority</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Response Time</th>
                    <th className="px-5 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {tickets.map((t) => (
                    <tr key={t._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#10233F]">{t.subject}</p>
                        <p className="text-xs text-slate-500 font-mono">{t.ticketNumber}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-700">
                        <p className="font-medium">{t.customerName}</p>
                        <p className="text-slate-500">{t.customerEmail || '—'}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        {t.assignedAgent?.name || <span className="text-slate-400">Unassigned</span>}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            PRIORITY_STYLE[t.priority] || PRIORITY_STYLE.medium
                          }`}
                        >
                          {t.priority}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold capitalize text-[#10233F]">
                        {String(t.status || '').replace('_', ' ')}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {t.responseTimeMinutes !== null ? `${t.responseTimeMinutes} min` : 'Pending'}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={() => setSelected(t)}
                          className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1769D2] hover:bg-blue-100"
                        >
                          Open Thread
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

      {/* Ticket Detail & Conversation Drawer */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-[#10233F]/40"
          role="dialog"
          aria-modal="true"
          aria-label="Ticket conversation"
        >
          <div className="w-full max-w-xl bg-white h-full shadow-2xl p-6 overflow-y-auto flex flex-col justify-between gap-5">
            <div className="space-y-5">
              <div className="flex items-start justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="text-xs font-mono text-[#1769D2]">{selected.ticketNumber}</span>
                  <h2 className="text-lg font-bold text-[#10233F]">{selected.subject}</h2>
                  <p className="text-xs text-slate-500">
                    {selected.customerName} • First response:{' '}
                    {selected.responseTimeMinutes !== null
                      ? `${selected.responseTimeMinutes} min`
                      : 'Awaiting agent reply'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close ticket"
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Assignment + Priority + Status Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 rounded-xl p-3.5">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    <UserCheck className="h-3 w-3 inline mr-1" />
                    Agent
                  </label>
                  <select
                    value={selected.assignedAgent?.id || ''}
                    onChange={(e) => handleAssign(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="">Unassigned</option>
                    {SUPPORT_AGENTS.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Priority</label>
                  <select
                    value={selected.priority}
                    onChange={(e) => handleMetaUpdate({ priority: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">Status</label>
                  <select
                    value={selected.status}
                    onChange={(e) => handleMetaUpdate({ status: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="waiting_customer">Waiting Customer</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>

              {/* Attachments */}
              {Array.isArray(selected.attachments) && selected.attachments.length > 0 && (
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-slate-500 inline-flex items-center gap-1">
                    <Paperclip className="h-3.5 w-3.5" /> Ticket Attachments
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {selected.attachments.map((att, i) => (
                      <a
                        key={att._id || i}
                        href={att.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-[#1769D2] hover:bg-blue-50"
                      >
                        {att.name}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Conversation History */}
              <div className="space-y-3">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Conversation History
                </h3>
                {(selected.messages || []).length === 0 ? (
                  <p className="text-xs text-slate-500">No messages yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {selected.messages.map((m, idx) => (
                      <div
                        key={m._id || idx}
                        className={`rounded-xl p-3 text-sm ${
                          m.senderRole === 'agent'
                            ? 'bg-blue-50 border border-blue-100 ml-6'
                            : 'bg-slate-100 mr-6'
                        }`}
                      >
                        <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                          <span className="font-semibold text-[#10233F]">{m.senderName}</span>
                          <span>{m.createdAt ? new Date(m.createdAt).toLocaleString() : ''}</span>
                        </div>
                        <p className="text-slate-800">{m.message}</p>
                        {Array.isArray(m.attachments) && m.attachments.length > 0 && (
                          <div className="mt-1.5 flex flex-wrap gap-2">
                            {m.attachments.map((a, ai) => (
                              <a
                                key={ai}
                                href={a.url}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs text-[#1769D2] underline inline-flex items-center gap-1"
                              >
                                <Paperclip className="h-3 w-3" /> {a.name}
                              </a>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Reply Form */}
            <form onSubmit={handleSendReply} className="border-t border-slate-100 pt-4 space-y-2.5">
              <textarea
                rows={2}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a support reply..."
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                required
              />
              <div className="flex gap-2">
                <input
                  type="url"
                  value={replyAttachmentUrl}
                  onChange={(e) => setReplyAttachmentUrl(e.target.value)}
                  placeholder="Optional attachment URL..."
                  className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1769D2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1358B3]"
                >
                  <Send className="h-3.5 w-3.5" /> Send Reply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log New Ticket Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10233F]/50"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleCreateTicket}
            className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#10233F]">Log Support Ticket</h2>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Customer Name"
              value={newTicket.customerName}
              onChange={(e) => setNewTicket((p) => ({ ...p, customerName: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="Customer Email"
              value={newTicket.customerEmail}
              onChange={(e) => setNewTicket((p) => ({ ...p, customerEmail: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Subject"
              value={newTicket.subject}
              onChange={(e) => setNewTicket((p) => ({ ...p, subject: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={newTicket.priority}
              onChange={(e) => setNewTicket((p) => ({ ...p, priority: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
            <textarea
              rows={3}
              placeholder="Initial customer inquiry..."
              value={newTicket.message}
              onChange={(e) => setNewTicket((p) => ({ ...p, message: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="rounded-lg px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white"
              >
                Create Ticket
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminPageContainer>
  );
}
