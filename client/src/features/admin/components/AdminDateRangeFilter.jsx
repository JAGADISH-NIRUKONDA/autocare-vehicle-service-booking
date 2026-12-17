import { useState } from 'react';
import { Calendar, RotateCcw } from 'lucide-react';
import '../styles/admin-tokens.css';

function formatDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getPresetDates(presetKey) {
  const today = new Date();
  const end = formatDateInput(today);
  const startObj = new Date(today);

  if (presetKey === '7d') {
    startObj.setDate(today.getDate() - 6);
  } else if (presetKey === '30d') {
    startObj.setDate(today.getDate() - 29);
  }

  return {
    preset: presetKey,
    startDate: formatDateInput(startObj),
    endDate: end,
  };
}

const PRESETS = [
  { key: 'today', label: 'Today' },
  { key: '7d', label: 'Last 7 Days' },
  { key: '30d', label: 'Last 30 Days' },
];

function AdminDateRangeFilter({
  value,
  onChange,
  defaultPreset = '7d',
  className = '',
}) {
  const todayStr = formatDateInput(new Date());
  const initial = value || getPresetDates(defaultPreset);

  const [activePreset, setActivePreset] = useState(initial.preset || defaultPreset);
  const [startDate, setStartDate] = useState(initial.startDate);
  const [endDate, setEndDate] = useState(initial.endDate);
  const [error, setError] = useState('');

  const handlePresetClick = (presetKey) => {
    const next = getPresetDates(presetKey);
    setActivePreset(presetKey);
    setStartDate(next.startDate);
    setEndDate(next.endDate);
    setError('');
    onChange?.(next);
  };

  const handleApply = (e) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      setError('Both start date and end date are required.');
      return;
    }
    if (startDate > todayStr || endDate > todayStr) {
      setError('Future dates are not allowed.');
      return;
    }
    if (endDate < startDate) {
      setError('End date cannot be earlier than start date.');
      return;
    }

    setError('');
    setActivePreset('custom');
    onChange?.({ preset: 'custom', startDate, endDate });
  };

  const handleReset = () => {
    const next = getPresetDates(defaultPreset);
    setActivePreset(defaultPreset);
    setStartDate(next.startDate);
    setEndDate(next.endDate);
    setError('');
    onChange?.(next);
  };

  return (
    <form
      onSubmit={handleApply}
      aria-label="Overview date range filter"
      className={`admin-theme rounded-xl border p-4 ${className}`.trim()}
      style={{
        backgroundColor: 'var(--admin-color-surface)',
        borderColor: 'var(--admin-color-border)',
        boxShadow: 'var(--admin-shadow-sm)',
      }}
    >
      <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
        {/* Presets */}
        <div className="flex flex-col gap-1.5">
          <span
            className="flex items-center gap-1.5 text-xs font-medium"
            style={{ color: 'var(--admin-color-text-secondary)' }}
          >
            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Date Range</span>
          </span>
          <div
            role="group"
            aria-label="Date range presets"
            className="inline-flex flex-wrap gap-1 rounded-lg border p-1"
            style={{
              borderColor: 'var(--admin-color-border)',
              backgroundColor: 'var(--admin-color-bg)',
            }}
          >
            {PRESETS.map((preset) => {
              const isActive = activePreset === preset.key;
              return (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => handlePresetClick(preset.key)}
                  aria-pressed={isActive}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                    isActive ? 'text-white shadow-xs' : 'hover:text-slate-900'
                  }`}
                  style={
                    isActive
                      ? { backgroundColor: 'var(--admin-color-blue)' }
                      : { color: 'var(--admin-color-text-secondary)' }
                  }
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Custom Range & Actions */}
        <div className="flex flex-wrap items-end gap-2.5">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="admin-filter-start-date"
              className="text-xs font-medium"
              style={{ color: 'var(--admin-color-text-secondary)' }}
            >
              Start date
            </label>
            <input
              id="admin-filter-start-date"
              type="date"
              value={startDate}
              max={todayStr}
              onChange={(e) => {
                setStartDate(e.target.value);
                setError('');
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
              htmlFor="admin-filter-end-date"
              className="text-xs font-medium"
              style={{ color: 'var(--admin-color-text-secondary)' }}
            >
              End date
            </label>
            <input
              id="admin-filter-end-date"
              type="date"
              value={endDate}
              max={todayStr}
              onChange={(e) => {
                setEndDate(e.target.value);
                setError('');
              }}
              className="h-9 rounded-lg border px-2.5 text-xs outline-none focus:ring-2"
              style={{
                backgroundColor: 'var(--admin-color-bg)',
                borderColor: 'var(--admin-color-border)',
                color: 'var(--admin-color-text-primary)',
              }}
            />
          </div>

          <button
            type="submit"
            className="h-9 rounded-lg px-3.5 text-xs font-semibold text-white transition-colors hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            style={{ backgroundColor: 'var(--admin-color-blue)' }}
          >
            Apply
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            style={{
              borderColor: 'var(--admin-color-border)',
              color: 'var(--admin-color-text-primary)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mt-2.5 text-xs font-medium"
          style={{ color: 'var(--admin-color-danger)' }}
        >
          {error}
        </p>
      )}
    </form>
  );
}

export default AdminDateRangeFilter;
