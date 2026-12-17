Here is the resolved, conflict-free code keeping the polished `feat/owner-onboarding-ui-polish` version:

```jsx
import { useState, useRef } from 'react';
import {
  Building2,
  User,
  Mail,
  Phone,
  MapPin,
  FileText,
  UploadCloud,
  X,
  CheckCircle2,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';

const INITIAL_VALUES = {
  centerName: '',
  ownerName: '',
  email: '',
  phone: '',
  address: '',
  description: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INDIAN_MOBILE_REGEX = /^(?:\+91|91|0)?[6-9]\d{9}$/;

export default function OwnerOnboardingForm({ onCancel }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef(null);

  const completedRequired = [
    values.centerName.trim(),
    values.ownerName.trim(),
    EMAIL_REGEX.test(values.email.trim()),
    INDIAN_MOBILE_REGEX.test(values.phone.replace(/[\s-]/g, '')),
    values.address.trim(),
  ].filter(Boolean).length;
  const progressPercent = Math.round((completedRequired / 5) * 100);

  const validate = () => {
    const nextErrors = {};
    if (!values.centerName.trim()) {
      nextErrors.centerName = 'Service center name is required.';
    }
    if (!values.ownerName.trim()) {
      nextErrors.ownerName = 'Owner name is required.';
    }
    if (!values.email.trim()) {
      nextErrors.email = 'Email is required.';
    } else if (!EMAIL_REGEX.test(values.email.trim())) {
      nextErrors.email = 'Enter a valid email address.';
    }
    const normalizedPhone = values.phone.replace(/[\s-]/g, '');
    if (!normalizedPhone) {
      nextErrors.phone = 'Phone number is required.';
    } else if (!INDIAN_MOBILE_REGEX.test(normalizedPhone)) {
      nextErrors.phone =
        'Enter a valid 10-digit Indian mobile number (e.g. +91 9876543210).';
    }
    if (!values.address.trim()) {
      nextErrors.address = 'Address is required.';
    }
    return nextErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (submitted) setSubmitted(false);
  };

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList || []).map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
      file,
      name: file.name,
      size: file.size,
      preview: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
    }));
    if (incoming.length > 0) {
      setFiles((prev) => [...prev, ...incoming]);
    }
  };

  const removeFile = (id) => {
    setFiles((prev) => {
      const target = prev.find((f) => f.id === id);
      if (target?.preview) URL.revokeObjectURL(target.preview);
      return prev.filter((f) => f.id !== id);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 600));
    setIsSubmitting(false);
    setSubmitted(true);
  };

  const handleCancel = () => {
    files.forEach((f) => f.preview && URL.revokeObjectURL(f.preview));
    setValues(INITIAL_VALUES);
    setErrors({});
    setFiles([]);
    setSubmitted(false);
    if (onCancel) onCancel();
  };

  const inputClass = (field, hasIcon = true) =>
    `w-full rounded-xl border ${
      hasIcon ? 'pl-10 pr-3.5' : 'px-3.5'
    } py-2.5 text-sm text-[#10233F] placeholder-[#10233F]/40 bg-white focus:outline-none focus:ring-2 transition-all duration-150 ${
      errors[field]
        ? 'border-red-500 focus:ring-red-200'
        : 'border-[#1769D2]/20 hover:border-[#1769D2]/45 focus:border-[#1769D2] focus:ring-[#1769D2]/15'
    }`;

  return (
    <div className="bg-white rounded-2xl border border-[#1769D2]/15 shadow-sm overflow-hidden">
      {/* Top Progress Header */}
      <div className="px-5 sm:px-7 py-5 bg-gradient-to-r from-[#10233F] to-[#1769D2] text-white">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-semibold tracking-tight">
              Service Center Onboarding
            </h2>
            <p className="text-xs sm:text-sm text-white/80 mt-0.5">
              Set up your AutoCare center profile and verification documents.
            </p>
          </div>
          <span className="inline-flex items-center self-start sm:self-auto px-3 py-1 rounded-full text-xs font-medium bg-white/15 text-white">
            {progressPercent}% Complete
          </span>
        </div>
        <div className="mt-4 h-2 w-full rounded-full bg-white/20 overflow-hidden">
          <div
            className="h-full rounded-full bg-white transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate className="p-5 sm:p-7 space-y-7">
        {submitted && (
          <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>Onboarding details saved successfully.</span>
          </div>
        )}

        {/* Section 1: Center & Owner Details */}
        <section className="space-y-4">
          <div className="border-b border-[#1769D2]/10 pb-2">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1769D2]">
              Center &amp; Owner Details
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="centerName"
                className="block text-sm font-medium text-[#10233F] mb-1.5"
              >
                Service Center Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-[#1769D2]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="centerName"
                  name="centerName"
                  type="text"
                  value={values.centerName}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  placeholder="e.g. Apex AutoCare Hub"
                  className={inputClass('centerName')}
                />
              </div>
              {errors.centerName && (
                <p className="mt-1 text-xs text-red-600">{errors.centerName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="ownerName"
                className="block text-sm font-medium text-[#10233F] mb-1.5"
              >
                Owner Name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-[#1769D2]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="ownerName"
                  name="ownerName"
                  type="text"
                  value={values.ownerName}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  placeholder="e.g. Rahul Sharma"
                  className={inputClass('ownerName')}
                />
              </div>
              {errors.ownerName && (
                <p className="mt-1 text-xs text-red-600">{errors.ownerName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-[#10233F] mb-1.5"
              >
                Email <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#1769D2]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={values.email}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  placeholder="owner@autocare.in"
                  className={inputClass('email')}
                />
              </div>
              {errors.email && (
                <p className="mt-1 text-xs text-red-600">{errors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-[#10233F] mb-1.5"
              >
                Phone Number <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-[#1769D2]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={values.phone}
                  onChange={handleChange}
                  disabled={isSubmitting}
                  placeholder="+91 9876543210"
                  className={inputClass('phone')}
                />
              </div>
              {errors.phone && (
                <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
              )}
            </div>
          </div>
        </section>

        {/* Section 2: Location & Overview */}
        <section className="space-y-4">
          <div className="border-b border-[#1769D2]/10 pb-2">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1769D2]">
              Location &amp; Overview
            </h3>
          </div>

          <div>
            <label
              htmlFor="address"
              className="block text-sm font-medium text-[#10233F] mb-1.5"
            >
              Address <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-[#1769D2]/70 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="address"
                name="address"
                type="text"
                value={values.address}
                onChange={handleChange}
                disabled={isSubmitting}
                placeholder="Street, City, State, Postal Code"
                className={inputClass('address')}
              />
            </div>
            {errors.address && (
              <p className="mt-1 text-xs text-red-600">{errors.address}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="description"
              className="block text-sm font-medium text-[#10233F] mb-1.5"
            >
              Description
            </label>
            <div className="relative">
              <FileText className="w-4 h-4 text-[#1769D2]/70 absolute left-3.5 top-3 pointer-events-none" />
              <textarea
                id="description"
                name="description"
                rows={3}
                value={values.description}
                onChange={handleChange}
                disabled={isSubmitting}
                placeholder="Describe your service bays, specialties, and facilities..."
                className={inputClass('description')}
              />
            </div>
          </div>
        </section>

        {/* Section 3: Verification Documents */}
        <section className="space-y-3">
          <div className="border-b border-[#1769D2]/10 pb-2">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#1769D2]">
              Verification Documents
            </h3>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setIsDragging(false);
              addFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-xl border-2 border-dashed p-6 text-center transition-all duration-150 ${
              isDragging
                ? 'border-[#1769D2] bg-[#F0F6FF]'
                : 'border-[#1769D2]/30 hover:border-[#1769D2] hover:bg-[#F0F6FF]/60'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*,.pdf"
              className="hidden"
              onChange={(e) => addFiles(e.target.files)}
            />
            <UploadCloud className="w-8 h-8 mx-auto text-[#1769D2] mb-2" />
            <p className="text-sm font-medium text-[#10233F]">
              Drag &amp; drop documents here, or{' '}
              <span className="text-[#1769D2] underline">browse</span>
            </p>
            <p className="text-xs text-[#10233F]/60 mt-1">
              Supports PNG, JPG, or PDF (GST certificate, trade license, center photos)
            </p>
          </div>

          {files.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {files.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-2.5 rounded-xl border border-[#1769D2]/15 bg-[#F0F6FF]/50"
                >
                  {item.preview ? (
                    <img
                      src={item.preview}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover shrink-0 border border-[#1769D2]/15"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-[#1769D2]/10 flex items-center justify-center shrink-0">
                      <ImageIcon className="w-5 h-5 text-[#1769D2]" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium text-[#10233F] truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#10233F]/60">
                      {(item.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(item.id);
                    }}
                    className="p-1 rounded-md text-[#10233F]/60 hover:text-red-600 hover:bg-red-50 transition-colors"
                    aria-label={`Remove ${item.name}`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Actions */}
        <div className="pt-3 border-t border-[#1769D2]/10 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isSubmitting}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-[#10233F]/20 text-sm font-medium text-[#10233F] hover:bg-[#F0F6FF] disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#1769D2] text-sm font-medium text-white hover:bg-[#1769D2]/90 shadow-xs disabled:opacity-60 transition-all"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? 'Submitting...' : 'Submit Onboarding'}
          </button>
        </div>
      </form>
    </div>
  );
}
```