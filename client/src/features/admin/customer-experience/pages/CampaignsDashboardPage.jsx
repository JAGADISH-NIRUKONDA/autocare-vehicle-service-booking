import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Megaphone,
  Tag,
  Calendar,
  BarChart3,
  FileBarChart2,
  Plus,
  Search,
  Pause,
  Play,
  X,
  Users,
} from 'lucide-react';
import AdminPageContainer from '../../components/AdminPageContainer.jsx';
import AdminPageTitle from '../../components/AdminPageTitle.jsx';
import AdminKpiCard from '../../components/AdminKpiCard.jsx';
import AdminLoadingState from '../../components/AdminLoadingState.jsx';
import AdminEmptyState from '../../components/AdminEmptyState.jsx';
import {
  AUDIENCE_OPTIONS,
  fetchCampaigns,
  createCampaign,
  updateCampaignStatus,
  fetchCampaignReport,
} from '../services/campaignService.js';

const STATUS_BADGE = {
  active: 'bg-emerald-50 text-emerald-700',
  scheduled: 'bg-blue-50 text-[#1769D2]',
  paused: 'bg-amber-50 text-amber-700',
  completed: 'bg-slate-100 text-slate-700',
  draft: 'bg-slate-100 text-slate-600',
};

export default function CampaignsDashboardPage() {
  const prefersReduced = useReducedMotion();
  const [filters, setFilters] = useState({ q: '', status: 'all', audience: 'all' });
  const [campaigns, setCampaigns] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    active: 0,
    scheduled: 0,
    totalSent: 0,
    totalRedeemed: 0,
    totalRevenue: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [report, setReport] = useState(null);
  const [form, setForm] = useState({
    title: '',
    description: '',
    channel: 'email',
    audienceSegment: 'all_customers',
    promoCode: '',
    discountType: 'percentage',
    discountValue: 15,
    scheduledFor: '',
    endsAt: '',
  });

  const loadCampaigns = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchCampaigns(activeFilters);
      setCampaigns(data.campaigns || []);
      setSummary(
        data.summary || {
          total: 0,
          active: 0,
          scheduled: 0,
          totalSent: 0,
          totalRedeemed: 0,
          totalRevenue: 0,
        }
      );
    } catch (err) {
      setError(err.message || 'Unable to load campaigns.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCampaigns(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    await createCampaign(form);
    setCreateOpen(false);
    setForm({
      title: '',
      description: '',
      channel: 'email',
      audienceSegment: 'all_customers',
      promoCode: '',
      discountType: 'percentage',
      discountValue: 15,
      scheduledFor: '',
      endsAt: '',
    });
    loadCampaigns(filters);
  };

  const handleStatusToggle = async (c) => {
    const next = c.status === 'active' ? 'paused' : 'active';
    await updateCampaignStatus(c._id, next);
    loadCampaigns(filters);
  };

  const handleOpenReport = async (id) => {
    const data = await fetchCampaignReport(id);
    setReport(data.report);
  };

  const maxSent = Math.max(1, ...campaigns.map((c) => Number(c.metrics?.sent || 0)));

  return (
    <AdminPageContainer>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <AdminPageTitle
          title="Notifications & Campaigns"
          subtitle="Create promotional & discount campaigns, target customer segments, schedule launches, and track delivery reports."
        />
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1358B3] shrink-0"
        >
          <Plus className="h-4 w-4" /> New Campaign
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
          <AdminKpiCard title="Active Campaigns" value={summary.active} icon={<Megaphone className="h-5 w-5" />} />
          <AdminKpiCard title="Scheduled" value={summary.scheduled} icon={<Calendar className="h-5 w-5" />} />
          <AdminKpiCard title="Total Redeemed" value={summary.totalRedeemed} icon={<Tag className="h-5 w-5" />} />
          <AdminKpiCard
            title="Campaign Revenue"
            value={`$${Number(summary.totalRevenue || 0).toLocaleString()}`}
            icon={<BarChart3 className="h-5 w-5" />}
          />
        </div>

        {/* Performance Analytics Chart */}
        {campaigns.length > 0 && (
          <section
            className="rounded-xl border bg-white p-5 space-y-3"
            style={{ borderColor: 'var(--admin-color-border)' }}
          >
            <h2 className="text-sm font-bold text-[#10233F] inline-flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#1769D2]" /> Campaign Reach &amp; Redemption Analytics
            </h2>
            <div className="space-y-2.5">
              {campaigns.slice(0, 5).map((c) => {
                const sent = Number(c.metrics?.sent || 0);
                const redeemed = Number(c.metrics?.redeemed || 0);
                const widthPct = Math.max(4, Math.round((sent / maxSent) * 100));
                return (
                  <div key={c._id} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-[#10233F]">{c.title}</span>
                      <span className="text-slate-500">
                        {sent} sent • {redeemed} redeemed ({c.conversionRate || 0}%)
                      </span>
                    </div>
                    <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#1769D2]"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Filter Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadCampaigns(filters);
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
              placeholder="Search campaign title or promo code..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <select
            value={filters.audience}
            onChange={(e) => {
              const next = { ...filters, audience: e.target.value };
              setFilters(next);
              loadCampaigns(next);
            }}
            aria-label="Filter by audience segment"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="all">All Audiences</option>
            {AUDIENCE_OPTIONS.map((a) => (
              <option key={a.value} value={a.value}>
                {a.label}
              </option>
            ))}
          </select>
          <select
            value={filters.status}
            onChange={(e) => {
              const next = { ...filters, status: e.target.value };
              setFilters(next);
              loadCampaigns(next);
            }}
            aria-label="Filter by status"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="scheduled">Scheduled</option>
            <option value="paused">Paused</option>
            <option value="completed">Completed</option>
          </select>
          <button type="submit" className="rounded-lg bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white">
            Apply
          </button>
        </form>

        {loading && <AdminLoadingState message="Loading campaigns..." />}
        {!loading && error && (
          <div className="rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-700">
            {error}
          </div>
        )}
        {!loading && !error && campaigns.length === 0 && (
          <AdminEmptyState
            title="No campaigns created yet"
            description="Launch targeted discount offers and customer engagement campaigns here."
          />
        )}

        {!loading && !error && campaigns.length > 0 && (
          <div
            className="rounded-xl border bg-white overflow-hidden"
            style={{ borderColor: 'var(--admin-color-border)' }}
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                  <tr>
                    <th className="px-5 py-3 font-semibold">Campaign</th>
                    <th className="px-5 py-3 font-semibold">Audience</th>
                    <th className="px-5 py-3 font-semibold">Promo &amp; Discount</th>
                    <th className="px-5 py-3 font-semibold">Status</th>
                    <th className="px-5 py-3 font-semibold">Conversion</th>
                    <th className="px-5 py-3 font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {campaigns.map((c) => (
                    <tr key={c._id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#10233F]">{c.title}</p>
                        <p className="text-xs text-slate-500 uppercase">{c.channel}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-700">
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-[#1769D2]" />
                          {c.audienceSegment.replace('_', ' ')} ({c.targetCount || 0})
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        {c.promoCode ? (
                          <span className="font-mono font-bold text-[#1769D2]">{c.promoCode}</span>
                        ) : (
                          '—'
                        )}{' '}
                        {c.discountValue > 0 &&
                          `(${c.discountType === 'percentage' ? `${c.discountValue}%` : `$${c.discountValue}`} off)`}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                            STATUS_BADGE[c.status] || STATUS_BADGE.draft
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-xs font-semibold text-[#10233F]">
                        {c.conversionRate || 0}%
                      </td>
                      <td className="px-5 py-3.5 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => handleStatusToggle(c)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-[#10233F] hover:bg-slate-200"
                        >
                          {c.status === 'active' ? (
                            <>
                              <Pause className="h-3 w-3" /> Pause
                            </>
                          ) : (
                            <>
                              <Play className="h-3 w-3" /> Launch
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleOpenReport(c._id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-[#1769D2] hover:bg-blue-100"
                        >
                          <FileBarChart2 className="h-3 w-3" /> Report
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

      {/* Create Campaign Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10233F]/50" role="dialog" aria-modal="true">
          <form onSubmit={handleCreate} className="w-full max-w-lg bg-white rounded-2xl p-6 shadow-xl space-y-3.5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#10233F]">Create Promotional Campaign</h2>
              <button type="button" onClick={() => setCreateOpen(false)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <input
              type="text"
              required
              placeholder="Campaign Title (e.g. Weekend Wash Discount)"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={form.audienceSegment}
                onChange={(e) => setForm((p) => ({ ...p, audienceSegment: e.target.value }))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                {AUDIENCE_OPTIONS.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
              <select
                value={form.channel}
                onChange={(e) => setForm((p) => ({ ...p, channel: e.target.value }))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="email">Email</option>
                <option value="in_app">In-App</option>
                <option value="sms">SMS</option>
                <option value="multi">Multi-Channel</option>
              </select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Promo Code"
                value={form.promoCode}
                onChange={(e) => setForm((p) => ({ ...p, promoCode: e.target.value }))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
              />
              <select
                value={form.discountType}
                onChange={(e) => setForm((p) => ({ ...p, discountType: e.target.value }))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              >
                <option value="percentage">% Discount</option>
                <option value="flat">$ Flat Off</option>
                <option value="none">No Discount</option>
              </select>
              <input
                type="number"
                min={0}
                value={form.discountValue}
                onChange={(e) => setForm((p) => ({ ...p, discountValue: Number(e.target.value) }))}
                className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-slate-500 mb-1">Schedule Start (optional)</label>
                <input
                  type="datetime-local"
                  value={form.scheduledFor}
                  onChange={(e) => setForm((p) => ({ ...p, scheduledFor: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-500 mb-1">End Date (optional)</label>
                <input
                  type="datetime-local"
                  value={form.endsAt}
                  onChange={(e) => setForm((p) => ({ ...p, endsAt: e.target.value }))}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <textarea
              rows={2}
              placeholder="Campaign description..."
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setCreateOpen(false)} className="rounded-lg px-4 py-2 text-sm text-slate-600">
                Cancel
              </button>
              <button type="submit" className="rounded-lg bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white">
                Create Campaign
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delivery Report Modal */}
      {report && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10233F]/50" role="dialog" aria-modal="true">
          <div className="w-full max-w-md bg-white rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-lg font-bold text-[#10233F]">Delivery Report</h2>
              <button type="button" onClick={() => setReport(null)}>
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>
            <p className="text-sm font-semibold text-[#1769D2]">{report.title}</p>
            <dl className="divide-y divide-slate-100 text-sm">
              <div className="py-2 flex justify-between">
                <dt className="text-slate-500">Sent / Delivered</dt>
                <dd className="font-semibold text-[#10233F]">
                  {report.sent} / {report.delivered} ({report.deliveryRate}%)
                </dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-slate-500">Open Rate</dt>
                <dd className="font-semibold text-[#10233F]">{report.openRate}%</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-slate-500">Click Rate</dt>
                <dd className="font-semibold text-[#10233F]">{report.clickRate}%</dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-slate-500">Redeemed (Conversion)</dt>
                <dd className="font-semibold text-emerald-700">
                  {report.redeemed} ({report.conversionRate}%)
                </dd>
              </div>
              <div className="py-2 flex justify-between">
                <dt className="text-slate-500">Revenue Generated</dt>
                <dd className="font-bold text-[#10233F]">${report.revenueGenerated}</dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </AdminPageContainer>
  );
}
