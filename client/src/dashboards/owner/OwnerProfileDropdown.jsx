import { useState, useRef, useEffect } from 'react';
import { User, Settings, LogOut } from 'lucide-react';

const MOCK_OWNER = {
  name: 'Rahul Sharma',
  email: 'rahul.sharma@apexautocare.in',
  initials: 'RS',
};

export default function OwnerProfileDropdown({
  isDark = false,
  onNavigate,
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleAction = (target) => {
    setOpen(false);
    if (onNavigate && target) onNavigate(target);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-9 h-9 rounded-full bg-[#1769D2] text-white flex items-center justify-center text-sm font-semibold hover:bg-[#1769D2]/90 focus:outline-none focus:ring-2 focus:ring-[#1769D2]/40 transition-colors"
        aria-label="Owner profile menu"
        aria-expanded={open}
      >
        {MOCK_OWNER.initials}
      </button>

      {open && (
        <div
          className={`absolute right-0 mt-2 w-64 rounded-2xl border shadow-lg z-50 overflow-hidden ${
            isDark
              ? 'bg-[#0F1F38] border-white/15 text-slate-100'
              : 'bg-white border-[#1769D2]/15 text-[#10233F]'
          }`}
        >
          <div
            className={`px-4 py-3 border-b ${
              isDark
                ? 'border-white/10 bg-white/5'
                : 'border-[#1769D2]/10 bg-[#F0F6FF]/60'
            }`}
          >
            <p className="text-sm font-semibold truncate">{MOCK_OWNER.name}</p>
            <p className="text-xs opacity-70 truncate">{MOCK_OWNER.email}</p>
          </div>

          <div className="py-1.5">
            <button
              type="button"
              onClick={() => handleAction('center-profile')}
              className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2.5 transition-colors ${
                isDark ? 'hover:bg-white/10' : 'hover:bg-[#F0F6FF]'
              }`}
            >
              <User className="w-4 h-4 text-[#1769D2]" />
              Profile
            </button>
            <button
              type="button"
              onClick={() => handleAction('settings')}
              className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2.5 transition-colors ${
                isDark ? 'hover:bg-white/10' : 'hover:bg-[#F0F6FF]'
              }`}
            >
              <Settings className="w-4 h-4 text-[#1769D2]" />
              Settings
            </button>
          </div>

          <div
            className={`py-1.5 border-t ${
              isDark ? 'border-white/10' : 'border-[#1769D2]/10'
            }`}
          >
            <button
              type="button"
              onClick={() => handleAction(null)}
              className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2.5 text-red-600 transition-colors ${
                isDark ? 'hover:bg-white/10' : 'hover:bg-red-50'
              }`}
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
