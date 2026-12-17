import { useState } from 'react';
import { Loader2, CheckCircle2 } from 'lucide-react';

const INITIAL_VALUES = {
  centerName: '',
  ownerName: '',
  email: '',
  phone: '',
  address: '',
  description: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function OwnerOnboardingForm({ onCancel }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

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
    if (!values.phone.trim()) {
      nextErrors.phone = 'Phone number is required.';
    }
    if (!values.address.trim()) {
      nextErrors.address = 'Address is required.';
    }
    if (!values.description.trim()) {
      nextErrors.description = 'Description is required.';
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
    setValues(INITIAL_VALUES);
    setErrors({});
    setSubmitted(false);
    if (onCancel) onCancel();
  };

  const inputClass = (field) =>
    `w-full rounded-lg border px-3.5 py-2 text-sm text-[#10233F] placeholder-[#10233F]/40 focus:outline-none focus:ring-2 transition-colors ${
      errors[field]
        ? 'border-red-500 focus:ring-red-200'
        : 'border-[#1769D2]/25 focus:border-[#1769D2] focus:ring-[#1769D2]/20'
    }`;

  return (
    <div className="bg-white rounded-xl border border-[#1769D2]/15 p-5 sm:p-6 shadow-xs">
      <div className="mb-5">
        <h2 className="text-base sm:text-lg font-semibold text-[#10233F]">
          Service Center Onboarding
        </h2>
        <p className="text-sm text-[#10233F]/70 mt-1">
          Complete your service center details to get started.
        </p>
      </div>

      {submitted && (
        <div className="mb-5 flex items-center gap-2.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>Onboarding details saved.</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="centerName"
              className="block text-sm font-medium text-[#10233F] mb-1.5"
            >
              Service Center Name <span className="text-red-500">*</span>
            </label>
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
            <input
              id="phone"
              name="phone"
              type="tel"
              value={values.phone}
              onChange={handleChange}
              disabled={isSubmitting}
              placeholder="+91 98765 43210"
              className={inputClass('phone')}
            />
            {errors.phone && (
              <p className="mt-1 text-xs text-red-600">{errors.phone}</p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="address"
            className="block text-sm font-medium text-[#10233F] mb-1.5"
          >
            Address <span className="text-red-500">*</span>
          </label>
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
          {errors.address && (
            <p className="mt-1 text-xs text-red-600">{errors.address}</p>
          )}
        </div>

        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-[#10233F] mb-1.5"
          >
            Description <span className="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={values.description}
            onChange={handleChange}
            disabled={isSubmitting}
            placeholder="Describe your service center, specialties, and facilities..."
            className={inputClass('description')}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-red-600">{errors.description}</p>
          )}
        </div>

        <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
          <button
            type="button"
            onClick={handleCancel}
            disabled={isSubmitting}
            className="w-full sm:w-auto px-4 py-2 rounded-lg border border-[#10233F]/20 text-sm font-medium text-[#10233F] hover:bg-[#F0F6FF] disabled:opacity-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2 rounded-lg bg-[#1769D2] text-sm font-medium text-white hover:bg-[#1769D2]/90 disabled:opacity-60 transition-colors"
          >
            {isSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </form>
    </div>
  );
}
