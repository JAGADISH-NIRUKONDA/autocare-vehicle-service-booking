import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X, Loader2 } from 'lucide-react';
import { MAX_VEHICLE_YEAR, validateVehicleForm } from '../services/vehicleService.js';

const EMPTY_FORM = {
  make: '',
  model: '',
  year: new Date().getFullYear(),
  registrationNumber: '',
  photoUrl: '',
  mileage: '',
  nextServiceDueDate: '',
};

const toInitialForm = (initialVehicle) =>
  initialVehicle
    ? {
        make: initialVehicle.make || '',
        model: initialVehicle.model || '',
        year: initialVehicle.year || new Date().getFullYear(),
        registrationNumber: initialVehicle.registrationNumber || '',
        photoUrl: initialVehicle.photoUrl || '',
        mileage: initialVehicle.mileage ?? '',
        nextServiceDueDate: initialVehicle.nextServiceDueDate || '',
      }
    : EMPTY_FORM;

export default function VehicleFormModal({ open, initialVehicle, onClose, onSubmit }) {
  if (!open) return null;
  return (
    <VehicleFormDialog
      key={initialVehicle?._id || 'new'}
      initialVehicle={initialVehicle}
      onClose={onClose}
      onSubmit={onSubmit}
    />
  );
}

function VehicleFormDialog({ initialVehicle, onClose, onSubmit }) {
  const prefersReduced = useReducedMotion();
  const [form, setForm] = useState(() => toInitialForm(initialVehicle));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !submitting) onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose, submitting]);

  const isEditing = Boolean(initialVehicle?._id);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    const result = validateVehicleForm(form);
    if (!result.isValid) {
      setErrors(result.errors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(result.payload);
      onClose();
    } catch (err) {
      setSubmitError(err.message || 'Could not save vehicle.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10233F]/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="vehicle-modal-title"
    >
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden"
      >
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 id="vehicle-modal-title" className="text-lg font-semibold text-[#10233F]">
            {isEditing ? 'Edit Vehicle' : 'Add Vehicle'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769D2]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
          {submitError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-sm text-rose-700">
              {submitError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="veh-make" className="block text-sm font-medium text-[#10233F] mb-1">
                Make *
              </label>
              <input
                id="veh-make"
                type="text"
                value={form.make}
                onChange={handleChange('make')}
                placeholder="e.g. Toyota"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1769D2]"
              />
              {errors.make && <p className="mt-1 text-xs text-rose-600">{errors.make}</p>}
            </div>

            <div>
              <label htmlFor="veh-model" className="block text-sm font-medium text-[#10233F] mb-1">
                Model *
              </label>
              <input
                id="veh-model"
                type="text"
                value={form.model}
                onChange={handleChange('model')}
                placeholder="e.g. Camry"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1769D2]"
              />
              {errors.model && <p className="mt-1 text-xs text-rose-600">{errors.model}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="veh-year" className="block text-sm font-medium text-[#10233F] mb-1">
                Year *
              </label>
              <input
                id="veh-year"
                type="number"
                min={1900}
                max={MAX_VEHICLE_YEAR}
                value={form.year}
                onChange={handleChange('year')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1769D2]"
              />
              {errors.year && <p className="mt-1 text-xs text-rose-600">{errors.year}</p>}
            </div>

            <div>
              <label htmlFor="veh-reg" className="block text-sm font-medium text-[#10233F] mb-1">
                Registration *
              </label>
              <input
                id="veh-reg"
                type="text"
                value={form.registrationNumber}
                onChange={handleChange('registrationNumber')}
                placeholder="e.g. TX-4829"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#1769D2]"
              />
              {errors.registrationNumber && (
                <p className="mt-1 text-xs text-rose-600">{errors.registrationNumber}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="veh-photo" className="block text-sm font-medium text-[#10233F] mb-1">
              Photo URL <span className="text-slate-400 font-normal">(optional)</span>
            </label>
            <input
              id="veh-photo"
              type="url"
              value={form.photoUrl}
              onChange={handleChange('photoUrl')}
              placeholder="https://example.com/my-car.jpg"
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1769D2]"
            />
            {errors.photoUrl && <p className="mt-1 text-xs text-rose-600">{errors.photoUrl}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="veh-mileage" className="block text-sm font-medium text-[#10233F] mb-1">
                Odometer (km)
              </label>
              <input
                id="veh-mileage"
                type="number"
                min={0}
                value={form.mileage}
                onChange={handleChange('mileage')}
                placeholder="e.g. 24500"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1769D2]"
              />
              {errors.mileage && <p className="mt-1 text-xs text-rose-600">{errors.mileage}</p>}
            </div>

            <div>
              <label htmlFor="veh-due" className="block text-sm font-medium text-[#10233F] mb-1">
                Next Service Due
              </label>
              <input
                id="veh-due"
                type="date"
                value={form.nextServiceDueDate}
                onChange={handleChange('nextServiceDueDate')}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1769D2]"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769D2]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1357b0] disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769D2]"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {isEditing ? 'Save Changes' : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
