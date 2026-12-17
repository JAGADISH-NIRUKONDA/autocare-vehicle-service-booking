import { useState, useRef, useEffect } from 'react';
import { Search, X, CalendarCheck, Wrench, Users } from 'lucide-react';

const MOCK_ITEMS = [
  { id: 'b-1', type: 'Booking', title: 'BK-1042 · Aarav Mehta', sub: 'Full Foam Wash · Completed' },
  { id: 'b-2', type: 'Booking', title: 'BK-1043 · Priya Nair', sub: 'Periodic Maintenance · In Progress' },
  { id: 'b-3', type: 'Booking', title: 'BK-1044 · Vikram Rao', sub: 'AC Service · Pending' },
  { id: 's-1', type: 'Service', title: 'Full Foam Wash & Vacuum', sub: '₹599 · 45 mins' },
  { id: 's-2', type: 'Service', title: 'Periodic Oil & Filter Change', sub: '₹2,499 · 90 mins' },
  { id: 's-3', type: 'Service', title: 'Ceramic Paint Protection', sub: '₹6,999 · 4 hrs' },
  { id: 'm-1', type: 'Mechanic', title: 'Karthik Gowda', sub: 'Engine & Periodic Maintenance' },
  { id: 'm-2', type: 'Mechanic', title: 'Suresh Babu', sub: 'AC & Electrical Diagnostics' },
];

const TYPE_ICONS = {
  Booking: CalendarCheck,
  Service: Wrench,
  Mechanic: Users,
};

export default function OwnerGlobalSearch({ isDark = false, onSelect }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      inputRef.current?.focus();
    }
  }, [open]);

  const q = query.trim().toLowerCase();
  const results = q
    ? MOCK_ITEMS.filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.sub.toLowerCase().includes(q) ||
          item.type.toLowerCase().includes(q)
      )
    : [];

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      setQuery('');
      setActiveIndex(-1);
      return;
    }
    if (results.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      const chosen = results[activeIndex];
      if (onSelect) onSelect(chosen);
      setOpen(false);
      setQuery('');
      setActiveIndex(-1);
    }
  };

  return (
    <div className="relative">
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`p-2 rounded-xl border transition-colors ${
            isDark
              ? 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
              : 'border-[#1769D2]/20 bg-[#F0F6FF] text-[#10233F] hover:bg-[#1769D2]/10'
          }`}
          aria-label="Open global search"
        >
          <Search className="w-4 h-4" />
        </button>
      ) : (
        <div className="relative w-56 sm:w-72">
          <Search className="w-4 h-4 text-[#1769D2] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(-1);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search bookings, services..."
            className={`w-full rounded-xl border pl-9 pr-8 py-1.5 text-xs sm:text-sm focus:outline-none focus:border-[#1769D2] ${
              isDark
                ? 'bg-[#081221] border-white/20 text-white placeholder-slate-400'
                : 'bg-white border-[#1769D2]/30 text-[#10233F] placeholder-[#10233F]/45'
            }`}
          />
          <button
            type="button"
            onClick={() => {
              if (query) {
                setQuery('');
                setActiveIndex(-1);
                inputRef.current?.focus();
              } else {
                setOpen(false);
              }
            }}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#1769D2]"
            aria-label={query ? 'Clear search' : 'Close search'}
          >
            <X className="w-3.5 h-3.5" />
          </button>

          {/* Results Dropdown */}
          {q && (
            <div
              className={`absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl border shadow-lg z-50 overflow-hidden ${
                isDark
                  ? 'bg-[#0F1F38] border-white/15 text-slate-100'
                  : 'bg-white border-[#1769D2]/15 text-[#10233F]'
              }`}
            >
              {results.length === 0 ? (
                <div className="p-4 text-center text-xs opacity-65">
                  No matching results for &ldquo;{query}&rdquo;
                </div>
              ) : (
                <ul className="max-h-72 overflow-y-auto divide-y divide-[#1769D2]/10">
                  {results.map((item, idx) => {
                    const Icon = TYPE_ICONS[item.type] || Search;
                    const isActive = idx === activeIndex;
                    return (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => {
                            if (onSelect) onSelect(item);
                            setOpen(false);
                            setQuery('');
                            setActiveIndex(-1);
                          }}
                          className={`w-full text-left px-3.5 py-2.5 flex items-center gap-3 transition-colors ${
                            isActive
                              ? 'bg-[#1769D2] text-white'
                              : isDark
                              ? 'hover:bg-white/10'
                              : 'hover:bg-[#F0F6FF]'
                          }`}
                        >
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-white' : 'text-[#1769D2]'
                            }`}
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold truncate">
                              {item.title}
                            </p>
                            <p
                              className={`text-[11px] truncate ${
                                isActive ? 'text-white/80' : 'opacity-65'
                              }`}
                            >
                              {item.type} · {item.sub}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
