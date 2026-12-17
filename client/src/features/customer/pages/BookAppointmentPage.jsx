import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Car,
  Building2,
  Calendar,
  Clock,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import BookingStepIndicator from '../components/BookingStepIndicator.jsx';
import { listVehicles } from '../services/vehicleService.js';
import { searchServiceCenters, getCenterSlots } from '../services/discoveryService.js';
import { getServiceDetail, formatDuration, formatPrice } from '../services/serviceDetailService.js';
import { createBooking } from '../services/bookingService.js';
import { listActiveOffers, validatePromoCode } from '../services/offerService.js';
import { getCustomerProfile } from '../services/customerPortalService.js';
import {
  BOOKING_STEPS,
  DEFAULT_TIME_SLOTS,
  getTodayIsoDate,
  validateBookingStep,
} from '../services/bookingWizardHelpers.js';

export default function BookAppointmentPage({ initialDraft, onGoToVehicles, onSubmitBooking }) {
  const prefersReduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const [vehicles, setVehicles] = useState([]);
  const [centers, setCenters] = useState([]);
  const [packages, setPackages] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [loadingPackages, setLoadingPackages] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedConfirmation, setSubmittedConfirmation] = useState(null);
  const [offers, setOffers] = useState([]);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [liveSlots, setLiveSlots] = useState(null);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoError, setPromoError] = useState('');
  const [applyingPromo, setApplyingPromo] = useState(false);

  const [draft, setDraft] = useState(() => ({
    vehicleId: initialDraft?.vehicleId || '',
    centerId: initialDraft?.center?._id || initialDraft?.centerId || '',
    packageId: initialDraft?.pkg?._id || initialDraft?.packageId || '',
    serviceName: initialDraft?.pkg?.name || initialDraft?.serviceName || '',
    priceEstimate: initialDraft?.pkg?.priceEstimate ?? initialDraft?.priceEstimate ?? 0,
    scheduledDate: getTodayIsoDate(),
    timeSlot: '',
    serviceMode: 'drop_off',
    pickupAddress: { label: 'Pickup', line1: '', city: '', state: '', postalCode: '' },
    notes: '',
  }));

  const loadWizardData = useCallback(async () => {
    setLoadingInit(true);
    setLoadError('');
    try {
      const [vehicleList, centerList, offerList, profile] = await Promise.all([
        listVehicles(),
        searchServiceCenters({ availableOnly: true }),
        listActiveOffers().catch(() => []),
        getCustomerProfile().catch(() => null),
      ]);
      setVehicles(vehicleList);
      setCenters(centerList);
      setOffers(offerList);
      const addrs = Array.isArray(profile?.addresses) ? profile.addresses : [];
      setSavedAddresses(addrs);
      if (addrs.length > 0) {
        const def = addrs.find((a) => a.isDefault) || addrs[0];
        setDraft((prev) => ({
          ...prev,
          pickupAddress: {
            label: def.label || 'Home',
            line1: def.line1 || '',
            city: def.city || '',
            state: def.state || '',
            postalCode: def.postalCode || '',
          },
        }));
      }
      if (vehicleList.length === 1) {
        setDraft((prev) => ({ ...prev, vehicleId: prev.vehicleId || vehicleList[0]._id }));
      }
    } catch (err) {
      setLoadError(err.message || 'Unable to load booking prerequisites.');
    } finally {
      setLoadingInit(false);
    }
  }, []);

  useEffect(() => {
    loadWizardData();
  }, [loadWizardData]);

  useEffect(() => {
    if (!draft.centerId) {
      setPackages([]);
      return;
    }
    let active = true;
    setLoadingPackages(true);
    getServiceDetail(draft.centerId)
      .then((data) => {
        if (!active) return;
        const list = data.packages || [];
        setPackages(list);
        if (list.length > 0 && !list.some((p) => p._id === draft.packageId)) {
          setDraft((prev) => ({
            ...prev,
            packageId: list[0]._id,
            serviceName: list[0].name,
            priceEstimate: list[0].priceEstimate,
          }));
        }
      })
      .catch(() => {
        if (active) setPackages([]);
      })
      .finally(() => {
        if (active) setLoadingPackages(false);
      });
    return () => {
      active = false;
    };
  }, [draft.centerId, draft.packageId]);

  const selectedVehicle = vehicles.find((v) => v._id === draft.vehicleId) || null;
  const selectedCenter =
    centers.find((c) => c._id === draft.centerId) || initialDraft?.center || null;
  const selectedPackage = packages.find((p) => p._id === draft.packageId) || null;
  const availableSlots =
    selectedPackage?.availableSlots?.length > 0
      ? selectedPackage.availableSlots
      : DEFAULT_TIME_SLOTS;

  useEffect(() => {
    if (!draft.centerId || !draft.scheduledDate) {
      setLiveSlots(null);
      return;
    }
    let active = true;
    getCenterSlots(draft.centerId, draft.scheduledDate, draft.packageId)
      .then((slots) => {
        if (!active) return;
        setLiveSlots(slots);
      })
      .catch(() => {
        if (active) setLiveSlots(null);
      });
    return () => {
      active = false;
    };
  }, [draft.centerId, draft.scheduledDate, draft.packageId]);

  const slotOptions = liveSlots
    ? liveSlots
    : availableSlots.map((time) => ({ time, available: true }));

  const handleNext = () => {
    const stepErrors = validateBookingStep(step, draft);
    if (Object.keys(stepErrors).length > 0) {
      setErrors(stepErrors);
      return;
    }
    setErrors({});
    setStep((prev) => Math.min(prev + 1, BOOKING_STEPS.length - 1));
  };

  const handleBack = () => {
    setErrors({});
    setSubmitError('');
    setStep((prev) => Math.max(prev - 1, 0));
  };

  const handleApplyPromo = async (codeOverride) => {
    const code = String(codeOverride ?? promoInput).trim().toUpperCase();
    if (!code) return;
    setApplyingPromo(true);
    setPromoError('');
    try {
      const res = await validatePromoCode(code, draft.priceEstimate);
      setAppliedPromo(res);
      setPromoInput(res.promoCode);
      setDraft((prev) => ({ ...prev, promoCode: res.promoCode }));
    } catch (err) {
      setAppliedPromo(null);
      setDraft((prev) => ({ ...prev, promoCode: '' }));
      setPromoError(err.message || 'Invalid promo code.');
    } finally {
      setApplyingPromo(false);
    }
  };

  const handleConfirm = async () => {
    const allErrors = validateBookingStep(3, draft);
    if (Object.keys(allErrors).length > 0) {
      setErrors(allErrors);
      return;
    }
    setSubmitting(true);
    setSubmitError('');
    try {
      const submitFn = onSubmitBooking || createBooking;
      const booking = await submitFn(draft);
      setSubmittedConfirmation(booking);
    } catch (err) {
      setSubmitError(err.message || 'Could not confirm booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-medium text-slate-500">Customer Dashboard / Appointments</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
          Book Appointment
        </h1>
      </div>

      <BookingStepIndicator currentStep={step} />

      {loadingInit && (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 animate-pulse space-y-4">
          <div className="h-5 w-48 bg-slate-200 rounded" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="h-24 bg-slate-100 rounded-xl" />
            <div className="h-24 bg-slate-100 rounded-xl" />
          </div>
        </div>
      )}

      {!loadingInit && loadError && (
        <div className="bg-white rounded-2xl border border-rose-200 p-6 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-[#10233F]">Unable to initialize wizard</h2>
              <p className="text-sm text-slate-600">{loadError}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={loadWizardData}
            className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-[#10233F] hover:bg-slate-50"
          >
            Retry
          </button>
        </div>
      )}

      {!loadingInit && !loadError && submittedConfirmation && (
        <div className="bg-white rounded-2xl border border-emerald-200 p-8 text-center space-y-3">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-emerald-50 flex items-center justify-center text-emerald-600">
            <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="text-xl font-bold text-[#10233F]">Booking Summary Confirmed</h2>
          <p className="text-sm text-slate-600">
            Reference <span className="font-semibold text-[#10233F]">{submittedConfirmation.reference || submittedConfirmation._id}</span>{' '}
            for {selectedVehicle?.make} {selectedVehicle?.model} on {draft.scheduledDate} at {draft.timeSlot}.
          </p>
        </div>
      )}

      {!loadingInit && !loadError && !submittedConfirmation && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-sm">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={prefersReduced ? false : { opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={prefersReduced ? undefined : { opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-5"
            >
              {/* STEP 0: VEHICLE */}
              {step === 0 && (
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-[#10233F]">1. Select Your Vehicle</h2>
                  {vehicles.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center space-y-3">
                      <Car className="h-8 w-8 text-[#1769D2] mx-auto" aria-hidden="true" />
                      <p className="text-sm text-slate-600">
                        Add a vehicle to your garage before booking an appointment.
                      </p>
                      <button
                        type="button"
                        onClick={onGoToVehicles}
                        className="rounded-xl bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1357b0]"
                      >
                        Go to My Vehicles
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {vehicles.map((v) => {
                        const selected = draft.vehicleId === v._id;
                        return (
                          <button
                            key={v._id}
                            type="button"
                            onClick={() => {
                              setDraft((p) => ({ ...p, vehicleId: v._id }));
                              setErrors((e) => ({ ...e, vehicleId: '' }));
                            }}
                            className={`text-left rounded-xl p-4 border transition-all ${
                              selected
                                ? 'border-[#1769D2] bg-blue-50/50 ring-2 ring-[#1769D2]/20'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <p className="text-xs font-semibold text-[#1769D2]">{v.year}</p>
                            <p className="font-semibold text-[#10233F]">
                              {v.make} {v.model}
                            </p>
                            <p className="text-xs text-slate-500 mt-1">{v.registrationNumber}</p>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {errors.vehicleId && <p className="text-xs text-rose-600">{errors.vehicleId}</p>}
                </div>
              )}

              {/* STEP 1: CENTER & SERVICE */}
              {step === 1 && (
                <div className="space-y-5">
                  <h2 className="text-lg font-semibold text-[#10233F]">
                    2. Choose Approved Center &amp; Service
                  </h2>
                  <div>
                    <label htmlFor="bk-center" className="block text-sm font-medium text-[#10233F] mb-1.5">
                      Service Center *
                    </label>
                    <select
                      id="bk-center"
                      value={draft.centerId}
                      onChange={(e) => {
                        setDraft((p) => ({
                          ...p,
                          centerId: e.target.value,
                          packageId: '',
                          serviceName: '',
                          priceEstimate: 0,
                        }));
                        setErrors((err) => ({ ...err, centerId: '' }));
                      }}
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1769D2]"
                    >
                      <option value="">Select an approved service center...</option>
                      {centers.map((c) => (
                        <option key={c._id} value={c._id}>
                          {c.name} {c.address?.city ? `(${c.address.city})` : ''}
                        </option>
                      ))}
                    </select>
                    {errors.centerId && <p className="mt-1 text-xs text-rose-600">{errors.centerId}</p>}
                  </div>

                  {draft.centerId && (
                    <div className="space-y-2">
                      <p className="text-sm font-medium text-[#10233F]">Service Package *</p>
                      {loadingPackages ? (
                        <div className="text-sm text-slate-500 flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" /> Loading packages...
                        </div>
                      ) : packages.length === 0 ? (
                        <button
                          type="button"
                          onClick={() => {
                            setDraft((p) => ({
                              ...p,
                              packageId: 'standard',
                              serviceName: 'Standard Inspection & Wash',
                              priceEstimate: 45,
                            }));
                            setErrors((err) => ({ ...err, packageId: '' }));
                          }}
                          className={`w-full text-left rounded-xl p-4 border ${
                            draft.packageId === 'standard'
                              ? 'border-[#1769D2] bg-blue-50/50'
                              : 'border-slate-200'
                          }`}
                        >
                          <div className="flex justify-between font-semibold text-sm text-[#10233F]">
                            <span>Standard Inspection &amp; Wash</span>
                            <span>{formatPrice(45)}</span>
                          </div>
                          <p className="text-xs text-slate-500 mt-1">
                            Default service request when center packages are not listed yet.
                          </p>
                        </button>
                      ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {packages.map((pkg) => {
                            const selected = draft.packageId === pkg._id;
                            return (
                              <button
                                key={pkg._id}
                                type="button"
                                onClick={() => {
                                  setDraft((p) => ({
                                    ...p,
                                    packageId: pkg._id,
                                    serviceName: pkg.name,
                                    priceEstimate: pkg.priceEstimate,
                                  }));
                                  setErrors((err) => ({ ...err, packageId: '' }));
                                }}
                                className={`text-left rounded-xl p-4 border transition-all ${
                                  selected
                                    ? 'border-[#1769D2] bg-blue-50/50 ring-2 ring-[#1769D2]/20'
                                    : 'border-slate-200 hover:border-slate-300'
                                }`}
                              >
                                <div className="flex justify-between items-start gap-2">
                                  <span className="font-semibold text-sm text-[#10233F]">{pkg.name}</span>
                                  <span className="font-bold text-sm text-[#1769D2]">
                                    {formatPrice(pkg.priceEstimate)}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-500 mt-1">
                                  {formatDuration(pkg.durationMinutes)}
                                </p>
                              </button>
                            );
                          })}
                        </div>
                      )}
                      {errors.packageId && <p className="text-xs text-rose-600">{errors.packageId}</p>}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 2: DATE & TIME SLOT */}
              {step === 2 && (
                <div className="space-y-5">
                  <h2 className="text-lg font-semibold text-[#10233F]">3. Pick Date &amp; Time Slot</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="bk-date" className="block text-sm font-medium text-[#10233F] mb-1">
                        Appointment Date *
                      </label>
                      <div className="relative">
                        <Calendar className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                        <input
                          id="bk-date"
                          type="date"
                          min={getTodayIsoDate()}
                          value={draft.scheduledDate}
                          onChange={(e) => {
                            setDraft((p) => ({ ...p, scheduledDate: e.target.value }));
                            setErrors((err) => ({ ...err, scheduledDate: '' }));
                          }}
                          className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1769D2]"
                        />
                      </div>
                      {errors.scheduledDate && (
                        <p className="mt-1 text-xs text-rose-600">{errors.scheduledDate}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-[#10233F] mb-2">Available Time Slots *</p>
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                      {slotOptions.map(({ time, available }) => {
                        const active = draft.timeSlot === time;
                        return (
                          <button
                            key={time}
                            type="button"
                            disabled={!available}
                            onClick={() => {
                              setDraft((p) => ({ ...p, timeSlot: time }));
                              setErrors((err) => ({ ...err, timeSlot: '' }));
                            }}
                            className={`inline-flex flex-col items-center justify-center gap-0.5 rounded-xl py-2 px-3 text-xs font-semibold border transition-colors ${
                              !available
                                ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                                : active
                                  ? 'bg-[#1769D2] text-white border-[#1769D2]'
                                  : 'bg-white text-[#10233F] border-slate-200 hover:border-[#1769D2]'
                            }`}
                          >
                            <span className="inline-flex items-center gap-1">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              {time}
                            </span>
                            {!available && <span className="text-[10px] no-underline">Booked</span>}
                          </button>
                        );
                      })}
                    </div>
                    {errors.timeSlot && <p className="mt-1 text-xs text-rose-600">{errors.timeSlot}</p>}
                  </div>

                  {/* Service Mode & Saved Pickup Address */}
                  <div className="space-y-3 pt-1">
                    <p className="text-sm font-medium text-[#10233F]">Service Handoff Mode</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        ['drop_off', 'Self Drop-Off', 'Bring your vehicle directly to the service center'],
                        ['pickup_dropoff', 'Pickup & Drop-Off', 'Valet pickup from your saved or entered address'],
                      ].map(([mode, title, desc]) => (
                        <button
                          key={mode}
                          type="button"
                          onClick={() => {
                            setDraft((p) => ({ ...p, serviceMode: mode }));
                            setErrors((e) => ({ ...e, pickupAddress: '' }));
                          }}
                          className={`text-left rounded-xl p-3.5 border transition-all ${
                            draft.serviceMode === mode
                              ? 'border-[#1769D2] bg-blue-50/50 ring-2 ring-[#1769D2]/20'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <p className="text-sm font-semibold text-[#10233F]">{title}</p>
                          <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                        </button>
                      ))}
                    </div>

                    {draft.serviceMode === 'pickup_dropoff' && (
                      <div className="rounded-xl border border-slate-200 bg-[#F4F8FD] p-4 space-y-3">
                        {savedAddresses.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {savedAddresses.map((addr, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() =>
                                  setDraft((p) => ({
                                    ...p,
                                    pickupAddress: {
                                      label: addr.label || 'Saved',
                                      line1: addr.line1 || '',
                                      city: addr.city || '',
                                      state: addr.state || '',
                                      postalCode: addr.postalCode || '',
                                    },
                                  }))
                                }
                                className="rounded-full bg-white border border-blue-200 px-3 py-1 text-xs font-semibold text-[#1769D2] hover:bg-blue-50"
                              >
                                {addr.label}: {addr.line1}
                              </button>
                            ))}
                          </div>
                        )}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            placeholder="Street Address *"
                            value={draft.pickupAddress?.line1 || ''}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                pickupAddress: { ...p.pickupAddress, line1: e.target.value },
                              }))
                            }
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                          <input
                            type="text"
                            placeholder="City *"
                            value={draft.pickupAddress?.city || ''}
                            onChange={(e) =>
                              setDraft((p) => ({
                                ...p,
                                pickupAddress: { ...p.pickupAddress, city: e.target.value },
                              }))
                            }
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                          />
                        </div>
                        {errors.pickupAddress && (
                          <p className="text-xs text-rose-600">{errors.pickupAddress}</p>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="bk-notes" className="block text-sm font-medium text-[#10233F] mb-1">
                      Notes for Mechanic <span className="text-slate-400 font-normal">(optional)</span>
                    </label>
                    <textarea
                      id="bk-notes"
                      rows={3}
                      value={draft.notes}
                      onChange={(e) => setDraft((p) => ({ ...p, notes: e.target.value }))}
                      placeholder="Any specific concerns, gate instructions, or requests..."
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1769D2]"
                    />
                    {errors.notes && <p className="mt-1 text-xs text-rose-600">{errors.notes}</p>}
                  </div>
                </div>
              )}

              {/* STEP 3: REVIEW & CONFIRM */}
              {step === 3 && (
                <div className="space-y-4">
                  <h2 className="text-lg font-semibold text-[#10233F]">4. Review &amp; Confirm</h2>
                  {submitError && (
                    <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700 flex flex-wrap items-center justify-between gap-2">
                      <span>{submitError}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSubmitError('');
                          setStep(2);
                        }}
                        className="font-semibold underline hover:text-rose-900"
                      >
                        Choose Another Slot
                      </button>
                    </div>
                  )}

                  <dl className="divide-y divide-slate-100 rounded-xl border border-slate-200 px-4 text-sm">
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-slate-500 inline-flex items-center gap-1.5">
                        <Car className="h-4 w-4 text-[#1769D2]" aria-hidden="true" /> Vehicle
                      </dt>
                      <dd className="font-semibold text-[#10233F] text-right">
                        {selectedVehicle
                          ? `${selectedVehicle.year} ${selectedVehicle.make} ${selectedVehicle.model} (${selectedVehicle.registrationNumber})`
                          : draft.vehicleId}
                      </dd>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-slate-500 inline-flex items-center gap-1.5">
                        <Building2 className="h-4 w-4 text-[#1769D2]" aria-hidden="true" /> Service Center
                      </dt>
                      <dd className="font-semibold text-[#10233F] text-right">
                        {selectedCenter?.name || draft.centerId}
                      </dd>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-slate-500">Package</dt>
                      <dd className="font-semibold text-[#10233F] text-right">
                        {draft.serviceName || 'Selected Service'} — {formatPrice(draft.priceEstimate)}
                      </dd>
                    </div>
                    {appliedPromo && (
                      <div className="py-3 flex justify-between gap-4 text-emerald-700">
                        <dt>Promo Discount ({appliedPromo.promoCode})</dt>
                        <dd className="font-semibold">-{formatPrice(appliedPromo.discountAmount)}</dd>
                      </div>
                    )}
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-slate-500 font-semibold">Estimated Total</dt>
                      <dd className="font-bold text-[#1769D2] text-right">
                        {formatPrice(appliedPromo ? appliedPromo.finalAmount : draft.priceEstimate)}
                      </dd>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-slate-500">Date &amp; Time</dt>
                      <dd className="font-semibold text-[#10233F] text-right">
                        {draft.scheduledDate} at {draft.timeSlot}
                      </dd>
                    </div>
                    <div className="py-3 flex justify-between gap-4">
                      <dt className="text-slate-500">Handoff Mode</dt>
                      <dd className="font-semibold text-[#10233F] text-right">
                        {draft.serviceMode === 'pickup_dropoff'
                          ? `Pickup & Drop-off (${draft.pickupAddress?.line1}, ${draft.pickupAddress?.city})`
                          : 'Self Drop-Off'}
                      </dd>
                    </div>
                    {draft.notes && (
                      <div className="py-3 flex justify-between gap-4">
                        <dt className="text-slate-500">Notes</dt>
                        <dd className="text-slate-700 text-right max-w-xs">{draft.notes}</dd>
                      </div>
                    )}
                  </dl>

                  {/* Promo Code Box */}
                  <div className="rounded-xl border border-slate-200 bg-[#F4F8FD] p-4 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label htmlFor="bk-promo" className="text-xs font-semibold text-[#10233F]">
                        Have a Promo Code?
                      </label>
                      {offers.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {offers.slice(0, 3).map((offer) => (
                            <button
                              key={offer._id}
                              type="button"
                              onClick={() => handleApplyPromo(offer.promoCode)}
                              className="rounded-full bg-white border border-blue-200 px-2.5 py-0.5 text-[11px] font-semibold text-[#1769D2] hover:bg-blue-50"
                            >
                              {offer.promoCode} ({offer.discountType === 'percentage' ? `${offer.discountValue}%` : `$${offer.discountValue}`} off)
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      <input
                        id="bk-promo"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="Enter promo code (e.g. RAIN20)"
                        className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm uppercase"
                      />
                      <button
                        type="button"
                        disabled={applyingPromo}
                        onClick={() => handleApplyPromo()}
                        className="rounded-lg bg-[#10233F] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1769D2] disabled:opacity-60"
                      >
                        {applyingPromo ? 'Checking...' : 'Apply'}
                      </button>
                    </div>
                    {promoError && <p className="text-xs text-rose-600">{promoError}</p>}
                    {appliedPromo && (
                      <p className="text-xs text-emerald-700 font-medium">
                        Applied {appliedPromo.promoCode}: saving {formatPrice(appliedPromo.discountAmount)}!
                      </p>
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Footer Navigation */}
          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={handleBack}
              disabled={step === 0 || submitting}
              className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back
            </button>

            {step < BOOKING_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1769D2] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1357b0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769D2]"
              >
                Next
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleConfirm}
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                Confirm Booking
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
