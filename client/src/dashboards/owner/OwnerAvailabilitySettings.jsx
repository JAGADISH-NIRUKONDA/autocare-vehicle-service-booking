import { useState } from 'react';
import {
  Clock,
  CalendarOff,
  Users,
  Plus,
  X,
  Save,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';

const DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const INITIAL_SETTINGS = {
  hours: DAYS.reduce(
    (acc, day) => ({
      ...acc,
      [day]: {
        open: day !== 'Sunday',
        start: '09:00',
        end: '19:00',
      },
    }),
    {}
  ),
  dailyCapacity: 12,
  blockedDates: ['2026-12-25', '2027-01-01'],
};

export default function OwnerAvailabilitySettings() {
  const [saved, setSaved] = useState(INITIAL_SETTINGS);
  const [draft, setDraft] = useState(INITIAL_SETTINGS);
  const [newDate, setNewDate] = useState('');
  const [savedBanner, setSavedBanner] = useState(false);

  const handleDayToggle = (day) => {
    setDraft((prev) => ({
      ...prev,
      hours: {
        ...prev.hours,
        [day]: { ...prev.hours[day], open: !prev.hours[day].open },
      },
    }));
    setSavedBanner(false);
  };

  const handleTimeChange = (day, field, value) => {
    setDraft((prev) => ({
      ...prev,
      hours: {
        ...prev.hours,
        [day]: { ...prev.hours[day], [field]: value },
      },
    }));
    setSavedBanner(false);
  };

  const handleAddBlockedDate = () => {
    if (!newDate || draft.blockedDates.includes(newDate)) return;
    setDraft((prev) => ({
      ...prev,
      blockedDates: [...prev.blockedDates, newDate].sort(),
    }));
    setNewDate('');
    setSavedBanner(false);
  };

  const handleRemoveBlockedDate = (date) => {
    setDraft((prev) => ({
      ...prev,
      blockedDates: prev.blockedDates.filter((d) => d !== date),
    }));
    setSavedBanner(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(draft);
    setSavedBanner(true);
  };

  const handleReset = () => {
    setDraft(saved);
    setNewDate('');
    setSavedBanner(false);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#10233F]">
              Availability Settings
            </h2>
            <p className="text-xs text-[#10233F]/65">
              Configure weekly hours, daily booking capacity, and blocked dates.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#10233F]/20 text-sm font-medium text-[#10233F] hover:bg-[#F0F6FF] transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1769D2] text-white text-sm font-medium hover:bg-[#1769D2]/90 transition-colors"
          >
            <Save className="w-4 h-4" />
            Save
          </button>
        </div>
      </div>

      {savedBanner && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>Availability settings saved.</span>
        </div>
      )}

      {/* Weekly Opening & Closing Hours */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs space-y-4">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1769D2]">
          Weekly Hours
        </h3>

        <div className="divide-y divide-[#1769D2]/10">
          {DAYS.map((day) => {
            const slot = draft.hours[day];
            return (
              <div
                key={day}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center justify-between sm:w-48">
                  <span className="text-sm font-medium text-[#10233F]">
                    {day}
                  </span>
                  <label className="inline-flex items-center gap-2 cursor-pointer text-xs text-[#10233F]/75">
                    <input
                      type="checkbox"
                      checked={slot.open}
                      onChange={() => handleDayToggle(day)}
                      className="rounded border-[#1769D2]/30 text-[#1769D2] focus:ring-[#1769D2]"
                    />
                    {slot.open ? 'Open' : 'Closed'}
                  </label>
                </div>

                {slot.open ? (
                  <div className="flex items-center gap-2">
                    <input
                      type="time"
                      value={slot.start}
                      onChange={(e) =>
                        handleTimeChange(day, 'start', e.target.value)
                      }
                      className="rounded-lg border border-[#1769D2]/20 px-2.5 py-1.5 text-xs text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                    />
                    <span className="text-xs text-[#10233F]/60">to</span>
                    <input
                      type="time"
                      value={slot.end}
                      onChange={(e) =>
                        handleTimeChange(day, 'end', e.target.value)
                      }
                      className="rounded-lg border border-[#1769D2]/20 px-2.5 py-1.5 text-xs text-[#10233F] focus:outline-none focus:border-[#1769D2]"
                    />
                  </div>
                ) : (
                  <span className="text-xs font-medium text-red-600">
                    Closed all day
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily Booking Capacity & Blocked Dates */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#1769D2]" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1769D2]">
              Daily Booking Capacity
            </h3>
          </div>
          <p className="text-xs text-[#10233F]/65">
            Maximum number of vehicle bookings accepted per day.
          </p>
          <input
            type="number"
            min="1"
            max="100"
            value={draft.dailyCapacity}
            onChange={(e) => {
              setDraft((prev) => ({
                ...prev,
                dailyCapacity: Math.max(1, Number(e.target.value) || 1),
              }));
              setSavedBanner(false);
            }}
            className="w-full sm:w-40 rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
          />
        </div>

        <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs space-y-3">
          <div className="flex items-center gap-2">
            <CalendarOff className="w-4 h-4 text-[#1769D2]" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1769D2]">
              Blocked Dates
            </h3>
          </div>

          <div className="flex gap-2">
            <input
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              className="flex-1 rounded-xl border border-[#1769D2]/20 px-3.5 py-2 text-sm text-[#10233F] focus:outline-none focus:border-[#1769D2]"
            />
            <button
              type="button"
              onClick={handleAddBlockedDate}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#1769D2] text-white text-xs font-medium hover:bg-[#1769D2]/90 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Block
            </button>
          </div>

          {draft.blockedDates.length === 0 ? (
            <p className="text-xs text-[#10233F]/60">No blocked dates.</p>
          ) : (
            <div className="flex flex-wrap gap-2 pt-1">
              {draft.blockedDates.map((date) => (
                <span
                  key={date}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F0F6FF] text-xs font-medium text-[#10233F] border border-[#1769D2]/20"
                >
                  {date}
                  <button
                    type="button"
                    onClick={() => handleRemoveBlockedDate(date)}
                    className="text-[#10233F]/60 hover:text-red-600"
                    aria-label={`Remove ${date}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </form>
  );
}
