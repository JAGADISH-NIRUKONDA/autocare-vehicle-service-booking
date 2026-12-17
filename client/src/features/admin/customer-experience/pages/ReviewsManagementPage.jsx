import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Star,
  Flag,
  EyeOff,
  CheckCircle2,
  MessageSquareReply,
  Search,
  BarChart3,
  Building2,
} from 'lucide-react';
import AdminPageContainer from '../../components/AdminPageContainer.jsx';
import AdminPageTitle from '../../components/AdminPageTitle.jsx';
import AdminKpiCard from '../../components/AdminKpiCard.jsx';
import AdminLoadingState from '../../components/AdminLoadingState.jsx';
import AdminEmptyState from '../../components/AdminEmptyState.jsx';
import {
  fetchAdminReviews,
  moderateAdminReview,
  flagAdminReview,
  respondToAdminReview,
} from '../services/reviewManagementService.js';

const MOD_BADGE = {
  published: 'bg-emerald-50 text-emerald-700',
  flagged: 'bg-amber-50 text-amber-700',
  hidden: 'bg-rose-50 text-rose-700',
};

export default function ReviewsManagementPage() {
  const prefersReduced = useReducedMotion();
  const [filters, setFilters] = useState({ q: '', rating: 'all', status: 'all' });
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({ total: 0, avgRating: 0, flagged: 0, hidden: 0, responded: 0 });
  const [centerAnalysis, setCenterAnalysis] = useState([]);
  const [ratingTrend, setRatingTrend] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});
  const [flagModalReview, setFlagModalReview] = useState(null);
  const [flagReason, setFlagReason] = useState('');

  const loadReviews = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchAdminReviews(activeFilters);
      setReviews(data.reviews || []);
      setSummary(data.summary || { total: 0, avgRating: 0, flagged: 0, hidden: 0, responded: 0 });
      setCenterAnalysis(data.centerAnalysis || []);
      setRatingTrend(data.ratingTrend || []);
    } catch (err) {
      setError(err.message || 'Unable to load reviews.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleModerate = async (reviewId, moderationStatus) => {
    await moderateAdminReview(reviewId, { moderationStatus });
    loadReviews(filters);
  };

  const handleFlagSubmit = async (e) => {
    e.preventDefault();
    if (!flagModalReview || !flagReason.trim()) return;
    await flagAdminReview(flagModalReview._id, flagReason);
    setFlagModalReview(null);
    setFlagReason('');
    loadReviews(filters);
  };

  const handleRespond = async (reviewId) => {
    const text = String(replyDrafts[reviewId] || '').trim();
    if (!text) return;
    await respondToAdminReview(reviewId, text);
    setReplyDrafts((prev) => ({ ...prev, [reviewId]: '' }));
    loadReviews(filters);
  };

  return (
    <AdminPageContainer>
      <AdminPageTitle
        title="Reviews Management"
        subtitle="Moderate customer feedback, flag policy violations, analyze center ratings, and manage official responses."
      />

      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="space-y-6"
      >
        {/* KPI Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AdminKpiCard title="Total Reviews" value={summary.total} icon={<Star className="h-5 w-5" />} />
          <AdminKpiCard title="Average Rating" value={`${summary.avgRating} / 5`} icon={<BarChart3 className="h-5 w-5" />} />
          <AdminKpiCard title="Flagged / Hidden" value={summary.flagged + summary.hidden} icon={<Flag className="h-5 w-5" />} />
          <AdminKpiCard title="Official Responses" value={summary.responded} icon={<MessageSquareReply className="h-5 w-5" />} />
        </div>

        {/* Analytics: Rating Trend Chart + Service-Center Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section
            className="rounded-xl border bg-white p-5 space-y-4"
            style={{ borderColor: 'var(--admin-color-border)' }}
          >
            <h2 className="text-sm font-bold text-[#10233F] inline-flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-[#1769D2]" /> Rating Trend Over Time
            </h2>
            {ratingTrend.length === 0 ? (
              <p className="text-xs text-slate-500">Trend data will populate as reviews arrive.</p>
            ) : (
              <div className="flex items-end gap-3 h-40 pt-4 border-b border-slate-100">
                {ratingTrend.map((point) => (
                  <div key={point.period} className="flex-1 flex flex-col items-center gap-1.5">
                    <span className="text-[11px] font-semibold text-[#1769D2]">
                      {point.avgRating}★
                    </span>
                    <div
                      className="w-full max-w-[42px] rounded-t-lg bg-[#1769D2] transition-all"
                      style={{ height: `${Math.max(12, (point.avgRating / 5) * 100)}px` }}
                      title={`${point.period}: ${point.avgRating} avg (${point.count} reviews)`}
                    />
                    <span className="text-[11px] text-slate-500">{point.period}</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section
            className="rounded-xl border bg-white p-5 space-y-3"
            style={{ borderColor: 'var(--admin-color-border)' }}
          >
            <h2 className="text-sm font-bold text-[#10233F] inline-flex items-center gap-2">
              <Building2 className="h-4 w-4 text-[#1769D2]" /> Service-Center Rating Analysis
            </h2>
            {centerAnalysis.length === 0 ? (
              <p className="text-xs text-slate-500">No service center ratings recorded yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 text-sm">
                {centerAnalysis.slice(0, 5).map((c) => (
                  <li key={c.centerId} className="py-2.5 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#10233F]">{c.centerName}</p>
                      <p className="text-xs text-slate-500">
                        {c.totalReviews} reviews • {c.flaggedCount} flagged/hidden
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      {c.avgRating}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Filter Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadReviews(filters);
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
              placeholder="Search review comment, center, or customer ID..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm"
            />
          </div>
          <select
            value={filters.rating}
            onChange={(e) => {
              const next = { ...filters, rating: e.target.value };
              setFilters(next);
              loadReviews(next);
            }}
            aria-label="Filter by rating"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="all">All Ratings</option>
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={String(r)}>
                {r} Stars
              </option>
            ))}
          </select>
          <select
            value={filters.status}
            onChange={(e) => {
              const next = { ...filters, status: e.target.value };
              setFilters(next);
              loadReviews(next);
            }}
            aria-label="Filter by moderation status"
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
          >
            <option value="all">All Moderation States</option>
            <option value="published">Published</option>
            <option value="flagged">Flagged</option>
            <option value="hidden">Hidden</option>
          </select>
          <button
            type="submit"
            className="rounded-lg bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1358B3]"
          >
            Apply
          </button>
        </form>

        {loading && <AdminLoadingState message="Loading customer reviews..." />}
        {!loading && error && (
          <div className="rounded-xl border border-rose-200 bg-white p-4 text-sm text-rose-700">
            {error}
          </div>
        )}
        {!loading && !error && reviews.length === 0 && (
          <AdminEmptyState
            title="No reviews match your filters"
            description="Customer service reviews and moderation actions appear here."
          />
        )}

        {!loading && !error && reviews.length > 0 && (
          <div className="space-y-4">
            {reviews.map((rev) => (
              <article
                key={rev._id}
                className="rounded-xl border bg-white p-5 space-y-3"
                style={{ borderColor: 'var(--admin-color-border)' }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-[#10233F]">{rev.centerName}</span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                          MOD_BADGE[rev.moderationStatus] || MOD_BADGE.published
                        }`}
                      >
                        {rev.moderationStatus}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      {Array.from({ length: Number(rev.rating || 0) }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                      ))}
                      <span className="text-xs text-slate-400 ml-2 font-mono">{rev.customerId}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleModerate(rev._id, 'published')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => setFlagModalReview(rev)}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100"
                    >
                      <Flag className="h-3.5 w-3.5" /> Flag
                    </button>
                    <button
                      type="button"
                      onClick={() => handleModerate(rev._id, 'hidden')}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <EyeOff className="h-3.5 w-3.5" /> Hide
                    </button>
                  </div>
                </div>

                <p className="text-sm text-slate-700">{rev.comment || 'No written comment.'}</p>
                {rev.flagReason && (
                  <p className="text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-1.5">
                    Flag reason: {rev.flagReason}
                  </p>
                )}

                {rev.officialResponse?.text ? (
                  <div className="rounded-lg bg-blue-50 border border-blue-100 px-3.5 py-2.5 text-xs text-[#10233F]">
                    <span className="font-semibold text-[#1769D2]">Official Response: </span>
                    {rev.officialResponse.text}
                  </div>
                ) : (
                  <div className="flex gap-2 pt-1">
                    <input
                      type="text"
                      value={replyDrafts[rev._id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((p) => ({ ...p, [rev._id]: e.target.value }))
                      }
                      placeholder="Write an official admin response..."
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleRespond(rev._id)}
                      className="rounded-lg bg-[#1769D2] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1358B3]"
                    >
                      Post Response
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </motion.div>

      {/* Flag Modal */}
      {flagModalReview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10233F]/50"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleFlagSubmit}
            className="w-full max-w-sm bg-white rounded-2xl p-6 shadow-xl space-y-4"
          >
            <h2 className="text-base font-bold text-[#10233F]">Flag Inappropriate Review</h2>
            <textarea
              rows={3}
              required
              value={flagReason}
              onChange={(e) => setFlagReason(e.target.value)}
              placeholder="Specify reason (spam, offensive language, fake booking)..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFlagModalReview(null)}
                className="rounded-lg px-4 py-2 text-sm text-slate-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white"
              >
                Flag Review
              </button>
            </div>
          </form>
        </div>
      )}
    </AdminPageContainer>
  );
}
