import { ChevronLeft, ChevronRight, Inbox, Loader2, RefreshCw, X } from 'lucide-react';
import useBookings, { DEFAULT_FILTERS, type BookingFilterState } from '../hooks/useBookings';
import BookingFilters from './BookingFilers';
import BookingTable from './BookingTable';
import { BOOKED_PERIODS, SELECTS, SLOT_PERIODS, SORTS } from './bookingFilterOptions';

const inr = (n?: number) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

const STATUS_TABS: { key: string; label: string }[] = [
  { key: '', label: 'All' },
  { key: 'confirmed', label: 'Confirmed' },
  { key: 'completed', label: 'Completed' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'pending', label: 'Awaiting payment' },
];

const fmtDate = (ymd: string) =>
  new Date(ymd + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

const Bookings = () => {
  const { bookings, counts, totals, total, totalPages, loading, error, filters, setFilters, reload, loadedAt } = useBookings();

  // Chips for every active filter, each removable
  const chips: { label: string; clear: Partial<BookingFilterState> }[] = [];
  const dateWord = filters.dateField === 'slot' ? 'Appointment' : 'Booked';
  if (filters.search) chips.push({ label: `“${filters.search}”`, clear: { search: '' } });
  if (filters.period) {
    const p = [...BOOKED_PERIODS, ...SLOT_PERIODS].find((x) => x.value === filters.period);
    chips.push({ label: `${dateWord}: ${p?.label || filters.period}`, clear: { period: '' } });
  }
  if (filters.startDate || filters.endDate || filters.date) {
    const from = filters.startDate || filters.date;
    const to = filters.endDate || filters.date;
    chips.push({
      label: `${dateWord}: ${from ? fmtDate(from) : '…'} – ${to ? fmtDate(to) : '…'}`,
      clear: { startDate: '', endDate: '', date: '' },
    });
  }
  SELECTS.forEach((s) => {
    const v = filters[s.key] as string;
    if (v) chips.push({ label: `${s.label}: ${s.options.find(([o]) => o === v)?.[1] || v}`, clear: { [s.key]: '' } });
  });
  if (filters.rescheduled === 'true') chips.push({ label: 'Rescheduled only', clear: { rescheduled: '' } });

  const anyFilter = chips.length > 0 || filters.bookingStatus !== '';
  const clearAll = () => setFilters({ ...DEFAULT_FILTERS, sort: filters.sort, limit: filters.limit });

  const from = total === 0 ? 0 : (filters.page - 1) * filters.limit + 1;
  const to = Math.min(total, filters.page * filters.limit);
  const sortLabel = SORTS.find(([v]) => v === filters.sort)?.[1] || '';

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-7xl space-y-5">
        {/* Heading */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Bookings</h1>
            <p className="mt-1 text-sm text-slate-500">Every booking on BookMyCuts. Newly booked appear at the top.</p>
          </div>
          <div className="flex items-center gap-3">
            {loadedAt && (
              <span className="hidden text-xs text-slate-500 sm:inline">
                Updated {loadedAt.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}
              </span>
            )}
            <button
              onClick={reload}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
          </div>
        </div>

        {/* Status tabs with counts */}
        <div className="flex gap-1 overflow-x-auto border-b border-slate-200" role="tablist">
          {STATUS_TABS.map((t) => {
            const active = filters.bookingStatus === t.key;
            const n = t.key ? counts[t.key as keyof typeof counts] : counts.all;
            return (
              <button
                key={t.key || 'all'}
                role="tab"
                aria-selected={active}
                onClick={() => setFilters({ bookingStatus: t.key, page: 1 })}
                className={`-mb-px inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium transition ${
                  active ? 'border-brand-600 text-slate-900' : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                {t.label}
                <span className={`rounded-full px-2 py-px text-xs font-semibold tabular-nums ${active ? 'bg-brand-50 text-brand-700' : 'bg-slate-100 text-slate-600'}`}>
                  {Number(n || 0).toLocaleString('en-IN')}
                </span>
              </button>
            );
          })}
        </div>

        <BookingFilters filters={filters} setFilters={setFilters} />

        {/* Active filters */}
        {anyFilter && (
          <div className="flex flex-wrap items-center gap-2">
            {chips.map((c) => (
              <span key={c.label} className="inline-flex items-center gap-1 rounded-full bg-white py-1 pl-3 pr-1 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                {c.label}
                <button onClick={() => setFilters({ ...c.clear, page: 1 })} className="rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700" aria-label={`Remove ${c.label}`}>
                  <X size={12} />
                </button>
              </span>
            ))}
            <button onClick={clearAll} className="text-xs font-semibold text-brand-600 hover:text-brand-700">
              Clear all
            </button>
          </div>
        )}

        {/* Results */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3 text-sm">
            <p className="text-slate-600">
              <span className="font-semibold text-slate-900 tabular-nums">{total.toLocaleString('en-IN')}</span> booking{total === 1 ? '' : 's'}
              <span className="text-slate-400"> · {sortLabel}</span>
            </p>
            <p className="text-slate-500">
              Value <span className="font-semibold text-slate-900 tabular-nums">{inr(totals.value)}</span>
              <span className="mx-2 text-slate-300">|</span>
              Collected <span className="font-semibold text-slate-900 tabular-nums">{inr(totals.paid)}</span>
            </p>
          </div>

          {error ? (
            <div role="alert" className="m-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}{' '}
              <button onClick={reload} className="font-semibold underline">Try again</button>
            </div>
          ) : loading && bookings.length === 0 ? (
            <div className="flex items-center justify-center gap-3 py-20 text-sm text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-brand-500" /> Loading bookings…
            </div>
          ) : bookings.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <Inbox size={22} />
              </span>
              <p className="mt-3 font-semibold text-slate-900">No bookings match</p>
              <p className="mt-1 text-sm text-slate-500">Try a different date or remove a filter.</p>
              {anyFilter && (
                <button onClick={clearAll} className="mt-4 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800">
                  Clear filters
                </button>
              )}
            </div>
          ) : (
            <div className={loading ? 'opacity-60 transition-opacity' : 'transition-opacity'}>
              <BookingTable bookings={bookings} startIndex={from - 1} now={loadedAt?.getTime() ?? 0} />
            </div>
          )}

          {/* Pagination */}
          {total > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-5 py-3 text-sm">
              <div className="flex items-center gap-2 text-slate-500">
                Rows
                <select
                  value={filters.limit}
                  onChange={(e) => setFilters({ limit: Number(e.target.value), page: 1 })}
                  className="h-8 rounded-md border border-slate-300 bg-white px-2 text-sm text-slate-700"
                  aria-label="Rows per page"
                >
                  {[10, 20, 50, 100].map((n) => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
                <span className="ml-2 tabular-nums">
                  {from}–{to} of {total.toLocaleString('en-IN')}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setFilters({ page: filters.page - 1 })}
                  disabled={filters.page <= 1}
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={15} /> Prev
                </button>
                <span className="px-3 tabular-nums text-slate-600">
                  Page <span className="font-semibold text-slate-900">{filters.page}</span> of {totalPages}
                </span>
                <button
                  onClick={() => setFilters({ page: filters.page + 1 })}
                  disabled={filters.page >= totalPages}
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next <ChevronRight size={15} />
                </button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Bookings;
