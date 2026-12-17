import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Search,
  MapPin,
  AlertCircle,
  RefreshCw,
  SlidersHorizontal,
  Building2,
  LayoutGrid,
  Map as MapIcon,
} from 'lucide-react';
import ServiceCenterCard from '../components/ServiceCenterCard.jsx';
import {
  SERVICE_TYPE_OPTIONS,
  searchServiceCenters,
  listFavorites,
  addFavorite,
  removeFavorite,
  sortCenters,
} from '../services/discoveryService.js';

const INITIAL_FILTERS = {
  q: '',
  location: '',
  serviceType: 'All',
  minRating: '',
  availableOnly: false,
};

export default function FindServicesPage({ onSelectCenter }) {
  const prefersReduced = useReducedMotion();
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [centers, setCenters] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [sortBy, setSortBy] = useState('rating');
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadCenters = useCallback(async (activeFilters) => {
    setLoading(true);
    setError('');
    try {
      const [results, favData] = await Promise.all([
        searchServiceCenters(activeFilters),
        listFavorites().catch(() => ({ favoriteIds: [] })),
      ]);
      setCenters(results);
      setFavoriteIds(favData.favoriteIds || []);
    } catch (err) {
      setError(err.message || 'Unable to load service centers.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCenters(filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    loadCenters(filters);
  };

  const handleReset = () => {
    setFilters(INITIAL_FILTERS);
    setFavoritesOnly(false);
    loadCenters(INITIAL_FILTERS);
  };

  const handleToggleFavorite = async (center) => {
    const isFav = favoriteIds.includes(center._id);
    try {
      const res = isFav ? await removeFavorite(center._id) : await addFavorite(center._id);
      setFavoriteIds(res.favoriteIds || []);
    } catch {
      // ignore transient toggle errors
    }
  };

  const filteredCenters = favoritesOnly
    ? centers.filter((c) => favoriteIds.includes(c._id))
    : centers;
  const visibleCenters = sortCenters(filteredCenters, sortBy);

  return (
    <motion.section
      initial={prefersReduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      className="space-y-6"
    >
      <div>
        <p className="text-xs font-medium text-slate-500">Customer Dashboard / Discovery</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#10233F] tracking-tight">
          Find Services
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Browse approved AutoCare service centers by location, specialty, rating, and slot availability.
        </p>
      </div>

      {/* Filter Bar */}
      <form
        onSubmit={handleSearch}
        className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={filters.q}
              onChange={(e) => setFilters((p) => ({ ...p, q: e.target.value }))}
              placeholder="Search center or keyword..."
              aria-label="Search service centers"
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1769D2]"
            />
          </div>

          <div className="relative">
            <MapPin className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input
              type="text"
              value={filters.location}
              onChange={(e) => setFilters((p) => ({ ...p, location: e.target.value }))}
              placeholder="City, state, or postal code"
              aria-label="Filter by location"
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1769D2]"
            />
          </div>

          <div className="relative">
            <SlidersHorizontal className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
            <select
              value={filters.serviceType}
              onChange={(e) => setFilters((p) => ({ ...p, serviceType: e.target.value }))}
              aria-label="Filter by service type"
              className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1769D2]"
            >
              {SERVICE_TYPE_OPTIONS.map((type) => (
                <option key={type} value={type}>
                  {type === 'All' ? 'All Service Types' : type}
                </option>
              ))}
            </select>
          </div>

          <select
            value={filters.minRating}
            onChange={(e) => setFilters((p) => ({ ...p, minRating: e.target.value }))}
            aria-label="Minimum rating"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#1769D2]"
          >
            <option value="">Any Rating</option>
            <option value="4">4.0+ Stars</option>
            <option value="4.5">4.5+ Stars</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-sm text-[#10233F] cursor-pointer">
              <input
                type="checkbox"
                checked={filters.availableOnly}
                onChange={(e) => setFilters((p) => ({ ...p, availableOnly: e.target.checked }))}
                className="h-4 w-4 rounded border-slate-300 text-[#1769D2] focus:ring-[#1769D2]"
              />
              Available slots only
            </label>
            <label className="inline-flex items-center gap-2 text-sm text-[#10233F] cursor-pointer">
              <input
                type="checkbox"
                checked={favoritesOnly}
                onChange={(e) => setFavoritesOnly(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
              />
              Saved favorites only ({favoriteIds.length})
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort service centers"
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium bg-white"
            >
              <option value="rating">Sort: Highest Rated</option>
              <option value="availability">Sort: Available First</option>
              <option value="name">Sort: Name (A–Z)</option>
            </select>

            <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-slate-50">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`p-1.5 rounded-lg ${
                  viewMode === 'grid' ? 'bg-white text-[#1769D2] shadow-xs' : 'text-slate-500'
                }`}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('location')}
                aria-label="Location list view"
                className={`p-1.5 rounded-lg ${
                  viewMode === 'location' ? 'bg-white text-[#1769D2] shadow-xs' : 'text-slate-500'
                }`}
              >
                <MapIcon className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="rounded-xl px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Reset
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1357b0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1769D2]"
            >
              Apply Filters
            </button>
          </div>
        </div>
      </form>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 animate-pulse">
              <div className="h-5 w-44 bg-slate-200 rounded" />
              <div className="h-3 w-28 bg-slate-200 rounded" />
              <div className="h-10 w-full bg-slate-100 rounded" />
              <div className="h-8 w-full bg-slate-100 rounded-lg" />
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-white rounded-2xl border border-rose-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold text-[#10233F]">Failed to load service centers</h2>
              <p className="text-sm text-slate-600">{error}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => loadCenters(filters)}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-[#10233F] hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {/* Empty */}
      {!loading && !error && visibleCenters.length === 0 && (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-blue-50 flex items-center justify-center text-[#1769D2]">
            <Building2 className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-semibold text-[#10233F]">No matching service centers</h2>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Try clearing some filters or searching a nearby city to see approved AutoCare partners.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-xl bg-[#1769D2] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1357b0]"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* Results */}
      {!loading && !error && visibleCenters.length > 0 && (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleCenters.map((center, index) => (
              <ServiceCenterCard
                key={center._id}
                center={center}
                index={index}
                isFavorite={favoriteIds.includes(center._id)}
                onToggleFavorite={handleToggleFavorite}
                onSelect={onSelectCenter}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100 shadow-sm">
            {visibleCenters.map((center) => (
              <div
                key={center._id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[#1769D2]" aria-hidden="true" />
                    <h2 className="font-semibold text-[#10233F]">{center.name}</h2>
                    <span className="text-xs font-semibold text-amber-700">
                      ★ {Number(center.rating || 4.5).toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 pl-6">
                    {[center.address?.street, center.address?.city, center.address?.state, center.address?.postalCode]
                      .filter(Boolean)
                      .join(', ') || 'Verified AutoCare Partner'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectCenter?.(center)}
                  className="rounded-xl bg-[#1769D2] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1357b0] shrink-0"
                >
                  View Services
                </button>
              </div>
            ))}
          </div>
        )
      )}
    </motion.section>
  );
}
