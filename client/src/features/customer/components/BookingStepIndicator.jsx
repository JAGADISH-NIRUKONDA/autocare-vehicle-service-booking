import { motion, useReducedMotion } from 'framer-motion';
import { Check } from 'lucide-react';
import { BOOKING_STEPS } from '../services/bookingWizardHelpers.js';

export default function BookingStepIndicator({ currentStep }) {
  const prefersReduced = useReducedMotion();
  const progress = ((currentStep + 1) / BOOKING_STEPS.length) * 100;

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-3">
      <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-[#1769D2] rounded-full"
          initial={false}
          animate={{ width: `${progress}%` }}
          transition={{ duration: prefersReduced ? 0 : 0.25 }}
        />
      </div>

      <ol className="grid grid-cols-4 gap-2">
        {BOOKING_STEPS.map((step, index) => {
          const done = index < currentStep;
          const active = index === currentStep;
          return (
            <li key={step.id} className="flex items-center gap-2 min-w-0">
              <span
                className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${
                  done
                    ? 'bg-emerald-600 text-white'
                    : active
                      ? 'bg-[#1769D2] text-white'
                      : 'bg-slate-100 text-slate-500'
                }`}
              >
                {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : index + 1}
              </span>
              <span
                className={`text-xs sm:text-sm font-medium truncate ${
                  active ? 'text-[#10233F]' : done ? 'text-emerald-700' : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
