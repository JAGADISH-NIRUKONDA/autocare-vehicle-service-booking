import { motion, useReducedMotion } from 'framer-motion';
import { Car, Eye, Pencil, Trash2 } from 'lucide-react';

export default function VehicleCard({ vehicle, index = 0, onView, onEdit, onDelete }) {
  const prefersReduced = useReducedMotion();

  return (
    <motion.article
      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: prefersReduced ? 0 : Math.min(index * 0.05, 0.3) }}
      whileHover={prefersReduced ? undefined : { y: -3 }}
      className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col"
    >
      <div className="h-40 bg-slate-100 relative overflow-hidden flex items-center justify-center">
        {vehicle.photoUrl ? (
          <img
            src={vehicle.photoUrl}
            alt={`${vehicle.year} ${vehicle.make} ${vehicle.model}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex flex-col items-center text-slate-400">
            <Car className="h-12 w-12 mb-1" aria-hidden="true" />
            <span className="text-xs font-medium">No photo added</span>
          </div>
        )}
        <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#10233F]/90 text-white tracking-wide">
          {vehicle.registrationNumber}
        </span>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#1769D2]">
            {vehicle.year}
          </p>
          <h2 className="text-lg font-semibold text-[#10233F] truncate">
            {vehicle.make} {vehicle.model}
          </h2>
        </div>

        <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => onView(vehicle)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-[#10233F] bg-slate-100 hover:bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769D2] transition-colors"
          >
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            Details
          </button>
          <button
            type="button"
            onClick={() => onEdit(vehicle)}
            aria-label={`Edit ${vehicle.make} ${vehicle.model}`}
            className="inline-flex items-center justify-center rounded-lg p-2 text-[#1769D2] bg-blue-50 hover:bg-blue-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769D2] transition-colors"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(vehicle)}
            aria-label={`Remove ${vehicle.make} ${vehicle.model}`}
            className="inline-flex items-center justify-center rounded-lg p-2 text-rose-600 bg-rose-50 hover:bg-rose-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 transition-colors"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.article>
  );
}
