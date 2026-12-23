// Header.tsx
import React from 'react';
import { useLocation } from 'react-router-dom';
import { ChevronRight, Menu } from 'lucide-react';
import { NAV_SECTIONS, isNavActive } from './nav';

interface HeaderProps {
  onMenuClick: () => void;
}

const DETAIL_LABELS: [RegExp, string][] = [
  [/^\/admin\/shop-owners\/.+/, 'Owner details'],
  [/^\/admin\/(shops|shops-detail)\/.+/, 'Shop details'],
  [/^\/admin\/bookings\/.+/, 'Booking details'],
  [/^\/admin\/shop-booking\/.+/, 'Shop bookings'],
  [/^\/admin\/shop-service\/.+/, 'Shop services'],
  [/^\/admin\/shop-barbers\/.+/, 'Shop barbers'],
];

const Header: React.FC<HeaderProps> = ({ onMenuClick }) => {
  const { pathname } = useLocation();

  let section = 'Overview';
  let page = 'Dashboard';
  for (const s of NAV_SECTIONS) {
    const hit = s.items.find((i) => isNavActive(pathname, i));
    if (hit) {
      section = s.title;
      page = hit.label;
    }
  }
  const detail = DETAIL_LABELS.find(([rx]) => rx.test(pathname))?.[1];

  const today = new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={onMenuClick}
            className="-ml-1 rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 md:hidden"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
            <span className="hidden text-slate-400 sm:inline">{section}</span>
            <ChevronRight size={14} className="hidden shrink-0 text-slate-300 sm:inline" />
            <span className={detail ? 'truncate text-slate-500' : 'truncate font-semibold text-slate-900'}>{page}</span>
            {detail && (
              <>
                <ChevronRight size={14} className="shrink-0 text-slate-300" />
                <span className="truncate font-semibold text-slate-900">{detail}</span>
              </>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden text-xs font-medium text-slate-500 md:inline">{today}</span>
          <div className="hidden h-6 w-px bg-slate-200 md:block" />
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">A</div>
            <div className="hidden leading-tight sm:block">
              <p className="text-sm font-semibold text-slate-900">Administrator</p>
              <p className="text-[11px] text-slate-500">Full access</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
