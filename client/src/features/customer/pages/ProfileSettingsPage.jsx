import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { UserCog, CheckCircle2, AlertCircle, Lock, Plus, Trash2, Loader2, LogIn } from 'lucide-react';
import { getCustomerProfile, updateCustomerProfile } from '../services/customerPortalService.js';
import {
  getActiveCustomerId,
  setActiveCustomerId,
  resetCustomerSession,
} from '../services/customerSession.js';

export default function ProfileSettingsPage() {
  const prefersReduced = useReducedMotion();
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    contactPreferences: {
      emailNotifications: true,
      smsNotifications: false,
      bookingReminders: true,
    },
    addresses: [],
    savedPaymentMethods: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [passwordNoteOpen, setPasswordNoteOpen] = useState(false);
  const [sessionInput, setSessionInput] = useState(() => getActiveCustomerId());

  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const profile = await getCustomerProfile();
      setForm({
        fullName: profile.fullName || '',
        email: profile.email || '',
        phone: profile.phone || '',
        contactPreferences: {
          emailNotifications: profile.contactPreferences?.emailNotifications !== false,
          smsNotifications: Boolean(profile.contactPreferences?.smsNotifications),
          bookingReminders: profile.contactPreferences?.bookingReminders !== false,
        },
        addresses: Array.isArray(profile.addresses) ? profile.addresses : [],
        savedPaymentMethods: Array.isArray(profile.savedPaymentMethods)
          ? profile.savedPaymentMethods
          : [],
      });
    } catch (err) {
      setError(err.message || 'Failed to load profile.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const updated = await updateCustomerProfile(form);
      setForm((prev) => ({ ...prev, ...updated }));
      setSuccess('Profile and preferences saved.');
    } catch (err) {
      setError(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const addAddress = () => {
    setForm((prev) => ({
      ...prev,
      addresses: [
        ...prev.addresses,
        { label: 'Home', line1: '', city: '', state: '', postalCode: '', isDefault: false },
      ],
    }));
  };

  const updateAddress = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      addresses: prev.addresses.map((addr, i) => (i === index ? { ...addr, [field]: value } : addr)),
    }));
  };

  const removeAddress = (index) => {
    setForm((prev) => ({
      ...prev,
      addresses: prev.addresses.filter((_, i) => i !== index),
    }));
  };

  const addPaymentMethod = () => {
    setForm((prev) => ({
      ...prev,
      savedPaymentMethods: [
        ...prev.savedPaymentMethods,
        { type: 'card', label: 'Primary Card', last4OrHandle: '', isDefault: false },
      ],
    }));
  };

  const updatePaymentMethod = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      savedPaymentMethods: prev.savedPaymentMethods.map((m, i) =>
        i === index ? { ...m, [field]: value } : m
      ),
    }));
  };

  const removePaymentMethod = (index) => {
    setForm((prev) => ({
      ...prev,
      savedPaymentMethods: prev.savedPaymentMethods.filter((_, i) => i !== index),
    }));
  };

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      <div>
        <p className="text-xs font-medium text-slate-500">Customer Dashboard / Account</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
          Profile &amp; Settings
        </h1>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 h-64 animate-pulse" />
      ) : (
        <form onSubmit={handleSave} className="space-y-6">
          {success && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-700 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4" /> {success}
            </div>
          )}
          {error && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 flex items-center gap-2">
              <AlertCircle className="h-4 w-4" /> {error}
            </div>
          )}

          {/* Customer Account Session Switcher */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#10233F] inline-flex items-center gap-2">
                <LogIn className="h-4 w-4 text-[#1769D2]" aria-hidden="true" />
                Active Customer Account
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Switch customer ID or email when testing scoped bookings, vehicles, and notifications.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={sessionInput}
                onChange={(e) => setSessionInput(e.target.value)}
                aria-label="Customer session ID"
                className="rounded-xl border border-slate-300 px-3 py-1.5 text-sm"
              />
              <button
                type="button"
                onClick={() => {
                  try {
                    setActiveCustomerId(sessionInput);
                    loadProfile();
                    setSuccess(`Switched active session to ${sessionInput.trim()}.`);
                  } catch (err) {
                    setError(err.message);
                  }
                }}
                className="rounded-xl bg-[#10233F] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1769D2]"
              >
                Switch
              </button>
              <button
                type="button"
                onClick={() => {
                  const def = resetCustomerSession();
                  setSessionInput(def);
                  loadProfile();
                  setSuccess(`Reset session to ${def}.`);
                }}
                className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Reset
              </button>
            </div>
          </div>

          {/* Personal Details */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-[#10233F] inline-flex items-center gap-2">
              <UserCog className="h-4 w-4 text-[#1769D2]" aria-hidden="true" />
              Personal Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="prof-name" className="block text-sm font-medium text-[#10233F] mb-1">
                  Full Name
                </label>
                <input
                  id="prof-name"
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="prof-email" className="block text-sm font-medium text-[#10233F] mb-1">
                  Email
                </label>
                <input
                  id="prof-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label htmlFor="prof-phone" className="block text-sm font-medium text-[#10233F] mb-1">
                  Phone
                </label>
                <input
                  id="prof-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Notification Preferences */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-3">
            <h2 className="text-base font-bold text-[#10233F]">Notification Preferences</h2>
            {[
              ['emailNotifications', 'Email updates for booking confirmations and receipts'],
              ['smsNotifications', 'SMS alerts when mechanic status changes'],
              ['bookingReminders', 'Appointment reminders 24 hours before service'],
            ].map(([key, label]) => (
              <label key={key} className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={Boolean(form.contactPreferences[key])}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      contactPreferences: {
                        ...p.contactPreferences,
                        [key]: e.target.checked,
                      },
                    }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-[#1769D2]"
                />
                {label}
              </label>
            ))}
          </div>

          {/* Saved Addresses */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#10233F]">Saved Addresses</h2>
              <button
                type="button"
                onClick={addAddress}
                className="inline-flex items-center gap-1 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1769D2] hover:bg-blue-100"
              >
                <Plus className="h-3.5 w-3.5" /> Add Address
              </button>
            </div>
            {form.addresses.length === 0 ? (
              <p className="text-sm text-slate-500">No saved pickup or home addresses yet.</p>
            ) : (
              <div className="space-y-3">
                {form.addresses.map((addr, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 sm:grid-cols-5 gap-2.5 items-center rounded-xl border border-slate-200 p-3"
                  >
                    <input
                      type="text"
                      placeholder="Label (Home)"
                      value={addr.label}
                      onChange={(e) => updateAddress(index, 'label', e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Street line 1"
                      value={addr.line1}
                      onChange={(e) => updateAddress(index, 'line1', e.target.value)}
                      className="sm:col-span-2 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="City"
                      value={addr.city}
                      onChange={(e) => updateAddress(index, 'city', e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Postal"
                        value={addr.postalCode}
                        onChange={(e) => updateAddress(index, 'postalCode', e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => removeAddress(index)}
                        aria-label="Remove address"
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Saved Payment Methods */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#10233F]">Saved Payment Methods</h2>
              <button
                type="button"
                onClick={addPaymentMethod}
                className="inline-flex items-center gap-1 rounded-xl bg-blue-50 px-3 py-1.5 text-xs font-semibold text-[#1769D2] hover:bg-blue-100"
              >
                <Plus className="h-3.5 w-3.5" /> Add Method
              </button>
            </div>
            {form.savedPaymentMethods.length === 0 ? (
              <p className="text-sm text-slate-500">No saved cards or UPI handles yet.</p>
            ) : (
              <div className="space-y-3">
                {form.savedPaymentMethods.map((pm, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-center rounded-xl border border-slate-200 p-3"
                  >
                    <select
                      value={pm.type}
                      onChange={(e) => updatePaymentMethod(index, 'type', e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm bg-white"
                    >
                      <option value="card">Card</option>
                      <option value="upi">UPI</option>
                      <option value="wallet">Wallet</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Label (e.g. HDFC Visa)"
                      value={pm.label}
                      onChange={(e) => updatePaymentMethod(index, 'label', e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                    />
                    <input
                      type="text"
                      placeholder="Last 4 digits or UPI ID"
                      value={pm.last4OrHandle}
                      onChange={(e) => updatePaymentMethod(index, 'last4OrHandle', e.target.value)}
                      className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <label className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                        <input
                          type="checkbox"
                          checked={Boolean(pm.isDefault)}
                          onChange={(e) => updatePaymentMethod(index, 'isDefault', e.target.checked)}
                        />
                        Default
                      </label>
                      <button
                        type="button"
                        onClick={() => removePaymentMethod(index)}
                        aria-label="Remove payment method"
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Security Entry Point & Save */}
          <div className="flex flex-wrap items-center justify-between gap-4">
            <button
              type="button"
              onClick={() => setPasswordNoteOpen((p) => !p)}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#10233F] hover:bg-slate-50"
            >
              <Lock className="h-4 w-4 text-[#1769D2]" aria-hidden="true" />
              Change Password
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1769D2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1357b0] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Save Changes
            </button>
          </div>

          {passwordNoteOpen && (
            <div className="rounded-xl bg-blue-50 border border-blue-200 p-4 text-sm text-[#10233F]">
              Password updates are managed through the shared AutoCare authentication service. Use your account security email link to reset or rotate credentials.
            </div>
          )}
        </form>
      )}
    </motion.section>
  );
}
