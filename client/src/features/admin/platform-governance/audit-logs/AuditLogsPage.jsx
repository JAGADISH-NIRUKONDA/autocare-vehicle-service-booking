import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  Filter,
  RefreshCw,
  RotateCcw,
  Shield,
  X,
} from 'lucide-react';
import AdminEmptyState from '../../components/AdminEmptyState.jsx';
import AdminLoadingState from '../../components/AdminLoadingState.jsx';
import AdminPageContainer from '../../components/AdminPageContainer.jsx';
import AdminPageTitle from '../../components/AdminPageTitle.jsx';
import '../../styles/admin-tokens.css';

const CATEGORY_BADGES = {
  auth: { bg: 'var(--admin-color-info-bg)', color: 'var(--admin-color-info)' },
  governance: { bg: 'var(--admin-color-warning-bg)', color: 'var(--admin-color-warning)' },
  security: { bg: 'var(--admin-color-danger-bg)', color: 'var(--admin-color-danger)' },
};

function formatTimestamp(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString();
}

function getTodayString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

const EMPTY_FILTERS = {
  dateFrom: '',
  dateTo: '',
  actor: '',
  category: '',
  action: '',
};

function AuditLogsPage() {
  const [logs, setLogs] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [page, setPage] = useState(1);
  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);
  const [filterError, setFilterError] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState('');
  const [selectedLog, setSelectedLog] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');

  const todayStr = getTodayString();

  const fetchAuditLogs = useCallback(async (targetPage, filters) => {
    setLoading(true);
    setError('');

    try {
      const params = new URLSearchParams({
        page: String(targetPage),
        limit: '20',
      });
      if (filters.dateFrom) params.set('dateFrom', filters.dateFrom);
      if (filters.dateTo) params.set('dateTo', filters.dateTo);
      if (filters.actor.trim()) params.set('actor', filters.actor.trim());
      if (filters.category.trim()) params.set('category', filters.category.trim());
      if (filters.action.trim()) params.set('action', filters.action.trim());

      const response = await fetch(`/api/admin/audit-logs?${params.toString()}`, {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error(`Failed to load audit logs (${response.status})`);
      }

      const result = await response.json();
      setLogs(Array.isArray(result.data) ? result.data : []);
      if (result.pagination) {
        setPagination(result.pagination);
      }
    } catch (err) {
      setError(err.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAuditLogs(page, appliedFilters);
  }, [fetchAuditLogs, page, appliedFilters]);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    const { dateFrom, dateTo } = draftFilters;

    if ((dateFrom && dateFrom > todayStr) || (dateTo && dateTo > todayStr)) {
      setFilterError('Future dates are not allowed.');
      return;
    }
    if (dateFrom && dateTo && dateTo < dateFrom) {
      setFilterError('End date cannot be earlier than start date.');
      return;
    }

    setFilterError('');
    setPage(1);
    setAppliedFilters({ ...draftFilters });
  };

  const handleResetFilters = () => {
    setFilterError('');
    setDraftFilters(EMPTY_FILTERS);
    setPage(1);
    setAppliedFilters(EMPTY_FILTERS);
  };

  const handleExportCsv = async () => {
    setExporting(true);
    setExportError('');

    try {
      const params = new URLSearchParams();
      if (appliedFilters.dateFrom) params.set('dateFrom', appliedFilters.dateFrom);
      if (appliedFilters.dateTo) params.set('dateTo', appliedFilters.dateTo);
      if (appliedFilters.actor.trim()) params.set('actor', appliedFilters.actor.trim());
      if (appliedFilters.category.trim()) params.set('category', appliedFilters.category.trim());
      if (appliedFilters.action.trim()) params.set('action', appliedFilters.action.trim());

      const query = params.toString();
      const response = await fetch(
        `/api/admin/audit-logs/export${query ? `?${query}` : ''}`,
        { credentials: 'include' }
      );

      if (!response.ok) {
        throw new Error(`Export failed (${response.status})`);
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `autocare-audit-logs-${todayStr}.csv`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setExportError(err.message || 'Failed to export audit logs');
    } finally {
      setExporting(false);
    }
  };

  const handleViewDetails = async (log) => {
    setSelectedLog(log);
    setDetailError('');
    if (!log._id) return;

    setDetailLoading(true);
    try {
      const response = await fetch(`/api/admin/audit-logs/${log._id}`, {
        credentials: 'include',
      });
      if (!response.ok) {
        throw new Error(`Failed to load details (${response.status})`);
      }
      const result = await response.json();
      if (result.data) {
        setSelectedLog(result.data);
      }
    } catch (err) {
      setDetailError(err.message || 'Failed to load audit log details');
    } finally {
      setDetailLoading(false);
    }
  };

  const headerActions = (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleExportCsv}
        disabled={exporting || loading}
        className="inline-flex h-9 items-center gap-2 rounded-lg px-3.5 text-sm font-medium text-white transition-colors hover:opacity-95 disabled:opacity-50"
        style={{ backgroundColor: 'var(--admin-color-blue)' }}
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
      </button>
      <button
        type="button"
        onClick={() => fetchAuditLogs(page, appliedFilters)}
        disabled={loading}
        className="inline-flex h-9 items-center gap-2 rounded-lg border px-3.5 text-sm font-medium transition-colors hover:bg-slate-100 disabled:opacity-50"
        style={{
          backgroundColor: 'var(--admin-color-surface)',
          borderColor: 'var(--admin-color-border)',
          color: 'var(--admin-color-text-primary)',
        }}
      >
        <RefreshCw
          className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
          aria-hidden="true"
        />
        <span>Refresh</span>
      </button>
    </div>
  );

  return (
    <AdminPageContainer>
      <AdminPageTitle
        title="Audit Logs"
        subtitle="Review recorded administrative actions across the AutoCare platform."
        action={headerActions}
      />

      {exportError && (
        <div
          role="alert"
          className="mb-4 flex items-center gap-2 rounded-xl border p-3 text-xs font-medium"
          style={{
            backgroundColor: 'var(--admin-color-danger-bg)',
            borderColor: 'var(--admin-color-danger)',
            color: 'var(--admin-color-danger)',
          }}
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{exportError}</span>
        </div>
      )}

      {/* Advanced Filters */}
      <form
        onSubmit={handleApplyFilters}
        aria-label="Audit log filters"
        className="mb-6 rounded-xl border p-4"
        style={{
          backgroundColor: 'var(--admin-color-surface)',
          borderColor: 'var(--admin-color-border)',
          boxShadow: 'var(--admin-shadow-sm)',
        }}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="audit-date-from"
              className="text-xs font-medium"
              style={{ color: 'var(--admin-color-text-secondary)' }}
            >
              Start date
            </label>
            <input
              id="audit-date-from"
              type="date"
              max={todayStr}
              value={draftFilters.dateFrom}
              onChange={(e) => {
                setDraftFilters((f) => ({ ...f, dateFrom: e.target.value }));
                setFilterError('');
              }}
              className="h-9 rounded-lg border px-2.5 text-xs outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--admin-color-bg)',
                borderColor: 'var(--admin-color-border)',
                color: 'var(--admin-color-text-primary)',
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="audit-date-to"
              className="text-xs font-medium"
              style={{ color: 'var(--admin-color-text-secondary)' }}
            >
              End date
            </label>
            <input
              id="audit-date-to"
              type="date"
              max={todayStr}
              value={draftFilters.dateTo}
              onChange={(e) => {
                setDraftFilters((f) => ({ ...f, dateTo: e.target.value }));
                setFilterError('');
              }}
              className="h-9 rounded-lg border px-2.5 text-xs outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--admin-color-bg)',
                borderColor: 'var(--admin-color-border)',
                color: 'var(--admin-color-text-primary)',
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="audit-actor"
              className="text-xs font-medium"
              style={{ color: 'var(--admin-color-text-secondary)' }}
            >
              Actor ID
            </label>
            <input
              id="audit-actor"
              type="text"
              placeholder="Actor ID..."
              value={draftFilters.actor}
              onChange={(e) =>
                setDraftFilters((f) => ({ ...f, actor: e.target.value }))
              }
              className="h-9 rounded-lg border px-2.5 text-xs outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--admin-color-bg)',
                borderColor: 'var(--admin-color-border)',
                color: 'var(--admin-color-text-primary)',
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="audit-category"
              className="text-xs font-medium"
              style={{ color: 'var(--admin-color-text-secondary)' }}
            >
              Category
            </label>
            <input
              id="audit-category"
              type="text"
              placeholder="e.g. governance"
              value={draftFilters.category}
              onChange={(e) =>
                setDraftFilters((f) => ({ ...f, category: e.target.value }))
              }
              className="h-9 rounded-lg border px-2.5 text-xs outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--admin-color-bg)',
                borderColor: 'var(--admin-color-border)',
                color: 'var(--admin-color-text-primary)',
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="audit-action"
              className="text-xs font-medium"
              style={{ color: 'var(--admin-color-text-secondary)' }}
            >
              Action
            </label>
            <input
              id="audit-action"
              type="text"
              placeholder="e.g. approve_center"
              value={draftFilters.action}
              onChange={(e) =>
                setDraftFilters((f) => ({ ...f, action: e.target.value }))
              }
              className="h-9 rounded-lg border px-2.5 text-xs outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--admin-color-bg)',
                borderColor: 'var(--admin-color-border)',
                color: 'var(--admin-color-text-primary)',
              }}
            />
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-white transition-colors hover:opacity-95"
              style={{ backgroundColor: 'var(--admin-color-blue)' }}
            >
              <Filter className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Apply Filters</span>
            </button>
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors hover:bg-slate-100"
              style={{
                borderColor: 'var(--admin-color-border)',
                color: 'var(--admin-color-text-primary)',
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Filters</span>
            </button>
          </div>
        </div>

        {filterError && (
          <p
            role="alert"
            className="mt-2 text-xs font-medium"
            style={{ color: 'var(--admin-color-danger)' }}
          >
            {filterError}
          </p>
        )}
      </form>

      {loading ? (
        <AdminLoadingState label="Loading audit logs..." size="medium" />
      ) : error ? (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border p-4 text-sm"
          style={{
            backgroundColor: 'var(--admin-color-danger-bg)',
            borderColor: 'var(--admin-color-danger)',
            color: 'var(--admin-color-danger)',
          }}
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      ) : logs.length === 0 ? (
        <AdminEmptyState
          title="No audit logs found"
          description="Administrative actions will appear here once recorded."
          icon={<Shield className="h-6 w-6" />}
        />
      ) : (
        <div
          className="overflow-hidden rounded-xl border"
          style={{
            backgroundColor: 'var(--admin-color-surface)',
            borderColor: 'var(--admin-color-border)',
            boxShadow: 'var(--admin-shadow-sm)',
          }}
        >
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr
                  className="border-b text-xs font-semibold uppercase tracking-wider"
                  style={{
                    backgroundColor: 'var(--admin-color-bg)',
                    borderColor: 'var(--admin-color-border)',
                    color: 'var(--admin-color-text-secondary)',
                  }}
                >
                  <th className="px-4 py-3">Actor</th>
                  <th className="px-4 py-3">Action</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Target Entity</th>
                  <th className="px-4 py-3">Timestamp</th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--admin-color-border)' }}>
                {logs.map((log, idx) => {
                  const badgeStyle = CATEGORY_BADGES[log.category] || {
                    bg: 'var(--admin-color-bg)',
                    color: 'var(--admin-color-text-secondary)',
                  };

                  return (
                    <tr
                      key={log._id || `${log.actorId}-${log.createdAt}-${idx}`}
                      className="transition-colors hover:bg-slate-50"
                      style={{ borderColor: 'var(--admin-color-border)' }}
                    >
                      <td className="px-4 py-3">
                        <p
                          className="font-medium"
                          style={{ color: 'var(--admin-color-text-primary)' }}
                        >
                          {log.actorEmail || log.actorId || '—'}
                        </p>
                        {log.actorRole && (
                          <p
                            className="text-xs"
                            style={{ color: 'var(--admin-color-text-secondary)' }}
                          >
                            {log.actorRole}
                          </p>
                        )}
                      </td>
                      <td
                        className="px-4 py-3 font-medium"
                        style={{ color: 'var(--admin-color-text-primary)' }}
                      >
                        {log.action || '—'}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize"
                          style={{
                            backgroundColor: badgeStyle.bg,
                            color: badgeStyle.color,
                          }}
                        >
                          {log.category || 'general'}
                        </span>
                      </td>
                      <td
                        className="px-4 py-3 text-xs"
                        style={{ color: 'var(--admin-color-text-secondary)' }}
                      >
                        {log.targetType
                          ? `${log.targetType}${log.targetId ? ` (${log.targetId})` : ''}`
                          : '—'}
                      </td>
                      <td
                        className="whitespace-nowrap px-4 py-3 text-xs"
                        style={{ color: 'var(--admin-color-text-secondary)' }}
                      >
                        {formatTimestamp(log.createdAt)}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleViewDetails(log)}
                          className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors hover:bg-slate-100"
                          style={{
                            borderColor: 'var(--admin-color-border)',
                            color: 'var(--admin-color-text-primary)',
                          }}
                        >
                          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>View Details</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div
            className="flex flex-col gap-3 border-t px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
            style={{ borderColor: 'var(--admin-color-border)' }}
          >
            <p
              className="text-xs"
              style={{ color: 'var(--admin-color-text-secondary)' }}
            >
              Page {pagination.page} of {Math.max(1, pagination.totalPages)} ({pagination.total} total)
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={pagination.page <= 1}
                className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors hover:bg-slate-100 disabled:opacity-50"
                style={{
                  borderColor: 'var(--admin-color-border)',
                  color: 'var(--admin-color-text-primary)',
                }}
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                disabled={
                  pagination.totalPages === 0 ||
                  pagination.page >= pagination.totalPages
                }
                className="inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-xs font-medium transition-colors hover:bg-slate-100 disabled:opacity-50"
                style={{
                  borderColor: 'var(--admin-color-border)',
                  color: 'var(--admin-color-text-primary)',
                }}
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Audit Detail Modal */}
      {selectedLog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="audit-detail-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-xl border p-5 sm:p-6"
            style={{
              backgroundColor: 'var(--admin-color-surface)',
              borderColor: 'var(--admin-color-border)',
              boxShadow: 'var(--admin-shadow-lg)',
            }}
          >
            <div className="mb-4 flex items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--admin-color-border)' }}>
              <h2
                id="audit-detail-title"
                className="text-base font-semibold"
                style={{ color: 'var(--admin-color-text-primary)' }}
              >
                Audit Record Details
              </h2>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                aria-label="Close audit detail modal"
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-slate-100"
                style={{ color: 'var(--admin-color-text-secondary)' }}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {detailLoading ? (
              <AdminLoadingState label="Loading record details..." size="small" />
            ) : (
              <div className="space-y-4 text-sm">
                {detailError && (
                  <p
                    role="alert"
                    className="text-xs font-medium"
                    style={{ color: 'var(--admin-color-danger)' }}
                  >
                    {detailError}
                  </p>
                )}

                <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <dt className="text-xs" style={{ color: 'var(--admin-color-text-secondary)' }}>Actor</dt>
                    <dd className="font-medium" style={{ color: 'var(--admin-color-text-primary)' }}>
                      {selectedLog.actorEmail || selectedLog.actorId || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs" style={{ color: 'var(--admin-color-text-secondary)' }}>Action</dt>
                    <dd className="font-medium" style={{ color: 'var(--admin-color-text-primary)' }}>
                      {selectedLog.action || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs" style={{ color: 'var(--admin-color-text-secondary)' }}>Category</dt>
                    <dd className="font-medium capitalize" style={{ color: 'var(--admin-color-text-primary)' }}>
                      {selectedLog.category || '—'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs" style={{ color: 'var(--admin-color-text-secondary)' }}>Timestamp</dt>
                    <dd className="font-medium" style={{ color: 'var(--admin-color-text-primary)' }}>
                      {formatTimestamp(selectedLog.createdAt)}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs" style={{ color: 'var(--admin-color-text-secondary)' }}>Affected Entity</dt>
                    <dd className="font-medium" style={{ color: 'var(--admin-color-text-primary)' }}>
                      {selectedLog.targetType
                        ? `${selectedLog.targetType}${selectedLog.targetId ? ` (${selectedLog.targetId})` : ''}`
                        : '—'}
                    </dd>
                  </div>
                </dl>

                {(selectedLog.metadata?.before || selectedLog.metadata?.after) && (
                  <div>
                    <h3
                      className="mb-2 text-xs font-semibold uppercase tracking-wider"
                      style={{ color: 'var(--admin-color-text-secondary)' }}
                    >
                      Before / After Comparison
                    </h3>
                    <div className="overflow-x-auto rounded-lg border" style={{ borderColor: 'var(--admin-color-border)' }}>
                      <table className="w-full border-collapse text-left text-xs">
                        <thead>
                          <tr style={{ backgroundColor: 'var(--admin-color-bg)' }}>
                            <th className="px-3 py-2">Field</th>
                            <th className="px-3 py-2">Before</th>
                            <th className="px-3 py-2">After</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y" style={{ borderColor: 'var(--admin-color-border)' }}>
                          {Array.from(
                            new Set([
                              ...Object.keys(selectedLog.metadata?.before || {}),
                              ...Object.keys(selectedLog.metadata?.after || {}),
                            ])
                          ).map((field) => {
                            const beforeVal = selectedLog.metadata?.before?.[field];
                            const afterVal = selectedLog.metadata?.after?.[field];
                            const changed =
                              JSON.stringify(beforeVal) !== JSON.stringify(afterVal);

                            return (
                              <tr
                                key={field}
                                style={
                                  changed
                                    ? { backgroundColor: 'var(--admin-color-warning-bg)' }
                                    : undefined
                                }
                              >
                                <td className="px-3 py-2 font-medium">{field}</td>
                                <td className="px-3 py-2">
                                  {beforeVal == null ? '—' : String(beforeVal)}
                                </td>
                                <td className="px-3 py-2">
                                  {afterVal == null ? '—' : String(afterVal)}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </AdminPageContainer>
  );
}

export default AuditLogsPage;
