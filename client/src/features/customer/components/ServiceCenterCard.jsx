import { motion, useReducedMotion } from 'framer-motion';
import { MapPin, Star, Phone, ArrowRight, CheckCircle2, Clock, Heart } from 'lucide-react';

export default function ServiceCenterCard({
  center,
  index = 0,
  isFavorite = false,
  onToggleFavorite,
  onSelect,
}) {
  const prefersReduced = useReducedMotion();
  const cityState = [center.address?.city, center.address?.state].filter(Boolean).join(', ');
  const available = center.isAvailable !== false;

  return (
    <motion.article
      initial={prefersReduced ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: prefersReduced ? 0 : Math.min(index * 0.05, 0.25) }}
      whileHover={prefersReduced ? undefined : { y: -3 }}
      className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow p-5 flex flex-col justify-between gap-4"
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#10233F] leading-snug">{center.name}</h2>
            {cityState && (
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5 text-[#1769D2]" aria-hidden="true" />
                {cityState}
              </p>
            )}
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {onToggleFavorite && (
              <button
                type="button"
                onClick={() => onToggleFavorite(center)}
                aria-label={isFavorite ? `Remove ${center.name} from favorites` : `Save ${center.name} to favorites`}
                className={`rounded-full p-1.5 border transition-colors ${
                  isFavorite
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-rose-500'
                }`}
              >
                <Heart className={`h-3.5 w-3.5 ${isFavorite ? 'fill-rose-500' : ''}`} />
              </button>
            )}
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 border border-amber-200 px-2.5 py-1 text-xs font-semibold text-amber-700">
              <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
              {Number(center.rating || 4.5).toFixed(1)}
            </span>
          </div>
        </div>

        <p className="text-sm text-slate-600 line-clamp-2">
          {center.description || 'Verified AutoCare service center offering routine maintenance and wash packages.'}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
              available
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-slate-100 text-slate-600 border border-slate-200'
            }`}
          >
            {available ? (
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Clock className="h-3 w-3" aria-hidden="true" />
            )}
            {available ? 'Slots available' : 'Limited slots'}
          </span>

          {(center.services || []).slice(0, 3).map((service, i) => (
            <span
              key={i}
              className="rounded-full bg-blue-50 text-[#1769D2] px-2.5 py-0.5 text-xs font-medium"
            >
              {typeof service === 'string' ? service : service.name}
            </span>
          ))}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 truncate">
          <Phone className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {center.contact?.phone || 'Contact via portal'}
        </span>

        <button
          type="button"
          onClick={() => onSelect?.(center)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1769D2] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1357b0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769D2] transition-colors shrink-0"
        >
          View Services
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>
    </motion.article>
  );
}
