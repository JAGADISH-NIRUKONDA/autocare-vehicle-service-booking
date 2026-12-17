import { useState } from 'react';
import {
  Settings,
  User,
  Mail,
  Phone,
  Bell,
  Globe,
  Save,
  RotateCcw,
  CheckCircle2,
} from 'lucide-react';

const INITIAL_SETTINGS = {
  ownerName: 'Rahul Sharma',
  email: 'rahul.sharma@apexautocare.in',
  phone: '+91 98765 43210',
  notifications: {
    emailAlerts: true,
    smsAlerts: true,
    bookingUpdates: true,
    payoutAlerts: false,
  },
  language: 'English',
};

const LANGUAGES = ['English', 'Hindi', 'Kannada', 'Tamil'];

const NOTIFICATION_LABELS = [
  { key: 'emailAlerts', label: 'Email Alerts' },
  { key: 'smsAlerts', label: 'SMS Alerts' },
  { key: 'bookingUpdates', label: 'Booking Updates' },
  { key: 'payoutAlerts', label: 'Payout Alerts' },
];

export default function OwnerSettings() {
  const [saved, setSaved] = useState(INITIAL_SETTINGS);
  const [draft, setDraft] = useState(INITIAL_SETTINGS);
  const [savedBanner, setSavedBanner] = useState(false);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setDraft((prev) => ({ ...prev, [name]: value }));
    setSavedBanner(false);
  };

  const toggleNotification = (key) => {
    setDraft((prev) => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      },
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
    setSavedBanner(false);
  };

  const inputClass =
    'w-full rounded-xl border border-[#1769D2]/20 pl-10 pr-3.5 py-2 text-sm text-[#10233F] bg-white focus:outline-none focus:border-[#1769D2] focus:ring-2 focus:ring-[#1769D2]/15';

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#10233F] text-white flex items-center justify-center shrink-0">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#10233F]">
              Account Settings
            </h2>
            <p className="text-xs text-[#10233F]/65">
              Manage your personal details, notification preferences, and language.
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
          <span>Account settings saved.</span>
        </div>
      )}

      {/* Owner Details */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
          Owner Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-[#10233F] mb-1.5">
              Owner Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#1769D2]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                name="ownerName"
                type="text"
                value={draft.ownerName}
                onChange={handleFieldChange}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#10233F] mb-1.5">
              Email
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#1769D2]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                name="email"
                type="email"
                value={draft.email}
                onChange={handleFieldChange}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#10233F] mb-1.5">
              Phone
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-[#1769D2]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                name="phone"
                type="tel"
                value={draft.phone}
                onChange={handleFieldChange}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[#10233F] mb-1.5">
              Language
            </label>
            <div className="relative">
              <Globe className="w-4 h-4 text-[#1769D2]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                name="language"
                value={draft.language}
                onChange={handleFieldChange}
                className={inputClass}
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Notification Preferences */}
      <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-[#1769D2]" />
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
            Notification Preferences
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {NOTIFICATION_LABELS.map(({ key, label }) => (
            <label
              key={key}
              className="flex items-center justify-between p-3.5 rounded-xl border border-[#1769D2]/15 hover:bg-[#F0F6FF]/50 cursor-pointer transition-colors"
            >
              <span className="text-sm font-medium text-[#10233F]">
                {label}
              </span>
              <input
                type="checkbox"
                checked={draft.notifications[key]}
                onChange={() => toggleNotification(key)}
                className="rounded border-[#1769D2]/30 text-[#1769D2] focus:ring-[#1769D2]"
              />
            </label>
          ))}
        </div>
      </div>
    </form>
  );
}
