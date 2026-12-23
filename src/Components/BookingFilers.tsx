import React, { useEffect, useState } from 'react';
import { CalendarRange, Search, SlidersHorizontal, X } from 'lucide-react';
import { type BookingFilterState } from '../hooks/useBookings';
import { BOOKED_PERIODS, SELECTS, SLOT_PERIODS, SORTS } from './bookingFilterOptions';

interface BookingFiltersProps {
  filters: BookingFilterState;
  setFilters: (patch: Partial<BookingFilterState>) => void;
}

const fieldCls =
  'h-9 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-500/15';

const BookingFilters: React.FC<BookingFiltersProps> = ({ filters, setFilters }) => {
  const [search, setSearch] = useState(filters.search);
  const [showMore, setShowMore] = useState(
    () => SELECTS.some((s) => filters[s.key] !== '') || filters.rescheduled === 'true'
  );

  // Keep the box in sync when filters are cleared elsewhere
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mirror external reset
    setSearch(filters.search);
  }, [filters.search]);

  // Debounced search
  useEffect(() => {
    if (search === filters.search) return;
    const t = setTimeout(() => setFilters({ search, page: 1 }), 350);
    return () => clearTimeout(t);
  }, [search, filters.search, setFilters]);

  const update = (patch: Partial<BookingFilterState>) => setFilters({ ...patch, page: 1 });
  const periods = filters.dateField === 'slot' ? SLOT_PERIODS : BOOKED_PERIODS;
  const hasCustomDate = !!(filters.date || filters.startDate || filters.endDate);
  const moreCount = SELECTS.filter((s) => filters[s.key] !== '').length + (filters.rescheduled === 'true' ? 1 : 0);

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Row 1: search + sort */}
      <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, mobile, shop or booking ID…"
            className={`${fieldCls} pl-9 pr-9`}
            aria-label="Search bookings"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-600" aria-label="Clear search">
              <X size={14} />
            </button>
          )}
        </div>
        <div className="flex gap-3">
          <select value={filters.sort} onChange={(e) => update({ sort: e.target.value })} className={`${fieldCls} md:w-60`} aria-label="Sort">
            {SORTS.map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowMore((v) => !v)}
            className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border px-3 text-sm font-medium shadow-sm transition ${
              showMore || moreCount ? 'border-brand-500/40 bg-brand-50 text-brand-700' : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
            aria-expanded={showMore}
          >
            <SlidersHorizontal size={15} /> Filters
            {moreCount > 0 && <span className="rounded-full bg-brand-600 px-1.5 text-[11px] font-bold text-white">{moreCount}</span>}
          </button>
        </div>
      </div>

      {/* Row 2: date */}
      <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <div className="inline-flex shrink-0 rounded-lg bg-slate-100 p-0.5" role="group" aria-label="Date applies to">
          {[
            ['booked', 'Booked on'],
            ['slot', 'Appointment'],
          ].map(([v, l]) => (
            <button
              key={v}
              type="button"
              onClick={() => update({ dateField: v, period: filters.period && (v === 'slot' ? SLOT_PERIODS : BOOKED_PERIODS).some((p) => p.value === filters.period) ? filters.period : '' })}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                filters.dateField === v ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
              aria-pressed={filters.dateField === v}
            >
              {l}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => update({ period: '', date: '', startDate: '', endDate: '' })}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              !filters.period && !hasCustomDate ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
            }`}
          >
            Any time
          </button>
          {periods.map((p) => (
            <button
              key={p.value}
              type="button"
              onClick={() => update({ period: p.value, date: '', startDate: '', endDate: '' })}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                filters.period === p.value ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 lg:ml-auto">
          <CalendarRange size={16} className="shrink-0 text-slate-400" />
          <input
            type="date"
            value={filters.startDate || filters.date}
            onChange={(e) => update({ startDate: e.target.value, date: '', period: '' })}
            className={`${fieldCls} w-auto`}
            aria-label="From date"
          />
          <span className="text-xs text-slate-400">to</span>
          <input
            type="date"
            value={filters.endDate || filters.date}
            min={filters.startDate || undefined}
            onChange={(e) => update({ endDate: e.target.value, date: '', period: '' })}
            className={`${fieldCls} w-auto`}
            aria-label="To date"
          />
        </div>
      </div>

      {/* Row 3: more filters */}
      {showMore && (
        <div className="grid grid-cols-1 gap-3 border-t border-slate-100 bg-slate-50/60 p-4 sm:grid-cols-2 lg:grid-cols-6">
          {SELECTS.map((s) => (
            <label key={s.key} className="block">
              <span className="mb-1 block text-xs font-medium text-slate-500">{s.label}</span>
              <select value={filters[s.key] as string} onChange={(e) => update({ [s.key]: e.target.value })} className={fieldCls}>
                <option value="">All</option>
                {s.options.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            </label>
          ))}
          <label className="flex items-end">
            <span className="flex h-9 w-full cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 shadow-sm">
              <input
                type="checkbox"
                checked={filters.rescheduled === 'true'}
                onChange={(e) => update({ rescheduled: e.target.checked ? 'true' : '' })}
                className="h-4 w-4 rounded border-slate-300 accent-brand-600"
              />
              Rescheduled only
            </span>
          </label>
        </div>
      )}
    </div>
  );
};

export default BookingFilters;
