import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Bell,
  Send,
  Clock,
  AlertOctagon,
  CheckCircle2,
  FileText,
  RefreshCw,
  Plus,
  Search,
} from 'lucide-react';
import AdminPageContainer from '../../components/AdminPageContainer.jsx';
import AdminPageTitle from '../../components/AdminPageTitle.jsx';
import AdminKpiCard from '../../components/AdminKpiCard.jsx';
import AdminLoadingState from '../../components/AdminLoadingState.jsx';
import AdminEmptyState from '../../components/AdminEmptyState.jsx';
import {
  fetchOperationalNotifications,
  fetchNotificationTemplates,
  createNotificationTemplate,
  sendOperationalNotification,
  retryOperationalNotification,
} from '../services/notificationDashboardService.js';

const DELIVERY_BADGE = {
  delivered: 'bg-emerald-50 text-emerald-700',
  sent: 'bg-emerald-50 text-emerald-700',
  scheduled: 'bg-blue-50 text-[#1769D2]',
  queued: 'bg-slate-100 text-slate-700',
  failed: 'bg-rose-50 text-rose-700',
};

export default function NotificationsDashboardPage() {
  const prefersReduced = useReducedMotion();
  const [filters, setFilters] = useState({ q: '', status: 'all', channel: 'all' });
  const [notifications, setNotifications] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [summary, setSummary] = useState({ total: 0, delivered: 0, scheduled: 0, failed: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [compose, setCompose] = useState({
    templateId: '',
    channel: 'in_app',
    recipientsText: '',
    title: '',
    body: '',
    scheduledFor: '',
  });
  const [newTpl, setNewTpl] = useState({ name: '', channel: 'in_app', subject: '', body: '' });
  const [tplOpen, setTplOpen] = useState(false);
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState('');

  const loadData = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const [notifRes, tplRes] = await Promise.all([
        fetchOperationalNotifications(activeFilters),
        fetchNotificationTemplates(),
      ]);
      setNotifications(notifRes.notifications || []);
      setSummary(notifRes.summary || { total: 0, delivered: 0, scheduled: 0, failed: 0 });
      setTemplates(tplRes.templates || []);
    } catch (err) {
      setError(err.message || 'Unable to load notifications.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const applyTemplate = (tplId) => {
    const tpl = templates.find((t) => t._id === tplId);
    if (!tpl) {
      setCompose((p) => ({ ...p, templateId: '' }));
      return;
    }
    setCompose((p) => ({
      ...p,
      templateId: tpl._id,
      channel: tpl.channel,
      title: tpl.subject,
      body: tpl.body,
    }));
  };

  const handleSend = async (e) => {
    e.preventDefault();
    const recipientIds = compose.recipientsText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (recipientIds.length === 0) return;

    setSending(true);
    setFeedback('');
    try {
      await sendOperationalNotification({
        templateId: compose.templateId,
        channel: compose.channel,
        recipientIds,
        title: compose.title,
        body: compose.body,
        scheduledFor: compose.scheduledFor || undefined,
      });
      setCompose({ templateId: '', channel: 'in_app', recipientsText: '', title: '', body: '', scheduledFor: '' });
      setFeedback('Notification dispatched.');
      loadData(filters);
    } catch (err) {
      setError(err.message || 'Dispatch failed.');
    } finally {
      setSending(false);
    }
  };

  const handleCreateTemplate = async (e) => {
    e.preventDefault();
    await createNotificationTemplate(newTpl);
    setNewTpl({ name: '', channel: 'in_app', subject: '', body: '' });
    setTplOpen(false);
    loadData(filters);
  };

  const handleRetry = async (id) => {
    await retryOperationalNotification(id);
    loadData(filters);
  };

  return (
    <AdminPageContainer>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <AdminPageTitle
          title="Operational Notifications"
          subtitle="Manage templates, send targeted notifications, schedule delivery, and monitor failures."
        />
        <button
          type="button"
          onClick={() => setTplOpen((p) => !p)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#10233F] hover:bg-slate-50 shrink-0"
        >
          <Plus className="h-4 w-4 text-[#1769D2]" /> New Template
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
          <AdminKpiCard title="Total Dispatches" value={summary.total} icon={<Bell className="h-5 w-5" />} />
          <AdminKpiCard title="Delivered" value={summary.delivered} icon={<CheckCircle2 className="h-5 w-5" />} />
          <AdminKpiCard title="Scheduled" value={summary.scheduled} icon={<Clock className="h-5 w-5" />} />
          <AdminKpiCard title="Failed Deliveries" value={summary.failed} icon={<AlertOctagon className="h-5 w-5" />} />
        </div>

        {/* Template Creator */}
        {tplOpen && (
          <form
            onSubmit={handleCreateTemplate}
            className="rounded-xl border bg-white p-5 space-y-3"
            style={{ borderColor: 'var(--admin-color-border)' }}
          >
            <h2 className="text-sm font-bold text-[#10233F] inline-flex items-center gap-2">
              <FileText className="h-4 w-4 text-[#1769D2]" /> Create Notification Template
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Template Name"
                value={newTpl.name}
                onChange={(e) => setNewTpl((p) => ({ ...p, name: e.target.value }))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
              <select
                value={newTpl.channel}
                onChange={(e) => setNewTpl((p) => ({ ...p, channel: e.target.value }))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="in_app">In-App</option>
                <option value="email">Email</option>
                <option value="sms">SMS</option>
              </select>
              <input
                type="text"
                required
                placeholder="Subject"
                value={newTpl.subject}
                onChange={(e) => setNewTpl((p) => ({ ...p, subject: e.target.value }))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <textarea
              rows={2}
              required
              placeholder="Template body..."
              value={newTpl.body}
              onChange={(e) => setNewTpl((p) => ({ ...p, body: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setTplOpen(false)}
                className="rounded-lg px-3.5 py-1.5 text-xs font-medium text-slate-600"
              >
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-[#1769D2] px-4 py-1.5 text-xs font-semibold text-white">
                Save Template
              </button>
            </div>
          </form>
        )}

        {/* Send / Schedule Composer */}
        <form
          onSubmit={handleSend}
          className="rounded-xl border bg-white p-5 space-y-4"
          style={{ borderColor: 'var(--admin-color-border)' }}
        >
          <h2 className="text-sm font-bold text-[#10233F] inline-flex items-center gap-2">
            <Send className="h-4 w-4 text-[#1769D2]" /> Send or Schedule Notification
          </h2>
          {feedback && (
            <p className="text-xs font-medium text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2">
              {feedback}
            </p>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <select
              value={compose.templateId}
              onChange={(e) => applyTemplate(e.target.value)}
              aria-label="Choose notification template"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="">Custom message (no template)</option>
              {templates.map((t) => (
                <option key={t._id} value={t._id}>
                  {t.name} ({t.channel})
                </option>
              ))}
            </select>
            <select
              value={compose.channel}
              onChange={(e) => setCompose((p) => ({ ...p, channel: e.target.value }))}
              aria-label="Channel"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="in_app">In-App</option>
              <option value="email">Email</option>
              <option value="sms">SMS</option>
            </select>
            <input
              type="datetime-local"
              value={compose.scheduledFor}
              onChange={(e) => setCompose((p) => ({ ...p, scheduledFor: e.target.value }))}
              aria-label="Schedule delivery time"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Recipient user IDs (comma-separated, e.g. cust-1, cust-2)"
              value={compose.recipientsText}
              onChange={(e) => setCompose((p) => ({ ...p, recipientsText: e.target.value }))}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              placeholder="Notification Title"
              value={compose.title}
              onChange={(e) => setCompose((p) => ({ ...p, title: e.target.value }))}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              placeholder="Message content..."
              value={compose.body}
              onChange={(e) => setCompose((p) => ({ ...p, body: e.target.value }))}
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              disabled={sending}
              className="rounded-lg bg-[#1769D2] px-5 py-2 text-sm font-semibold text-white hover:bg-[#1358B3] disabled:opacity-60"
            >
              {compose.scheduledFor ? 'Schedule' : 'Send Now'}
            </button>
          </div>
        </form>

        {/* Filter & Delivery Tracking Table */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadData(filters);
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
              placeholder="Search title, body, or recipient ID..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <select
            value={filters.status}
            onChange={(e) => {
              const next = { ...filters, status: e.target.value };
              setFilters(next);
              loadData(next);
            }}
            aria-label="Filter by delivery status"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="all">All Delivery States</option>
            <option value="delivered">Delivered</option>
            <option value="scheduled">Scheduled</option>
            <option value="failed">Failed Only</option>
          </select>
          <button
            type="submit"
            className="rounded-lg bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white"
          >
            Apply
          </button>
        </form>

        {loading && <AdminLoadingState message="Loading notifications..." />}
        {!loading && error && (
          <div className="rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-700">
            {error}
          </div>
        )}
        {!loading && !error && notifications.length === 0 && (
          <AdminEmptyState
            title="No operational notifications"
            description="Sent, scheduled, and failed notification logs will appear here."
          />
        )}

        {!loading && !error && notifications.length > 0 && (
          <div
            className="rounded-xl border bg-white overflow-hidden"
            style={{ borderColor: 'var(--admin-color-border)' }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Notification</th>
                    <th className="px-5 py-3 font-semibold">Channel</th>
                    <th className="px-5 py-3 font-semibold">Recipients</th>
                    <th className="px-5 py-3 font-semibold">Delivery State</th>
                    <th className="px-5 py-3 font-semibold">Failure / Schedule</th>
                    <th className="px-5 py-3 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {notifications.map((n) => (
                    <tr key={n._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#10233F]">{n.title}</p>
                        <p className="text-xs text-slate-500 line-clamp-1">{n.body}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs uppercase font-semibold text-slate-600">
                        {n.channel}
                      </td>
                      <td className="px-5 py-3.5 text-xs">{(n.recipientIds || []).length} users</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            DELIVERY_BADGE[n.deliveryStatus] || DELIVERY_BADGE.queued
                          }`}
                        >
                          {n.deliveryStatus}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {n.deliveryStatus === 'failed'
                          ? n.failureReason || 'Failed'
                          : n.scheduledFor
                            ? `For ${new Date(n.scheduledFor).toLocaleString()}`
                            : 'Immediate'}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        {n.deliveryStatus === 'failed' ? (
                          <button
                            type="button"
                            onClick={() => handleRetry(n._id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <RefreshCw className="h-3.5 w-3.5" /> Retry
                          </button>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </motion.div>
    </AdminPageContainer>
  );
}
