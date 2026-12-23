import { ChevronRight, Repeat2, Store } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AdminBooking } from '../hooks/useBookings';

interface BookingTableProps {
  bookings: AdminBooking[];
  startIndex: number;
  /** Time the list was fetched; used for "New" and "x min ago". */
  now: number;
}

const inr = (n?: number) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;

const BOOKING_STYLE: Record<string, string> = {
  confirmed: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  completed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  pending: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  cancelled: 'bg-red-50 text-red-700 ring-red-600/20',
};
const PAYMENT_STYLE: Record<string, string> = {
  paid: 'text-emerald-700',
  partial: 'text-blue-700',
  unpaid: 'text-slate-500',
  refunded: 'text-violet-700',
  failed: 'text-red-700',
};
const PAYMENT_LABEL: Record<string, string> = { paid: 'Paid', partial: 'Partly paid', unpaid: 'Unpaid', refunded: 'Refunded', failed: 'Failed' };
const TYPE_LABEL: Record<string, string> = { advance: 'Advance', full: 'Full', cod: 'At shop' };
const CANCEL_LABEL: Record<string, string> = { user: 'by customer', shop: 'by shop', system: 'unpaid timeout' };

const cap = (s?: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : '');

const timeAgo = (iso: string, now: number) => {
  const mins = Math.round((now - new Date(iso).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d} d ago`;
  return new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

const fmtDay = (d?: string) =>
  d ? new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' }) : '—';
const fmtTime = (d?: string) =>
  d ? new Date(d).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }) : '';

const BookingTable = ({ bookings, startIndex, now }: BookingTableProps) => {
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
            <th scope="col" className="py-3 pl-5 pr-3">Booking</th>
            <th scope="col" className="px-3 py-3">Customer</th>
            <th scope="col" className="px-3 py-3">Shop</th>
            <th scope="col" className="px-3 py-3">Appointment</th>
            <th scope="col" className="px-3 py-3">Status</th>
            <th scope="col" className="px-3 py-3 text-right">Amount</th>
            <th scope="col" className="py-3 pl-3 pr-5"><span className="sr-only">Open</span></th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {bookings.map((b, i) => {
            const isNew = now - new Date(b.createdAt).getTime() < 24 * 60 * 60 * 1000;
            const slotStart = b.timeSlot?.startingTime || b.bookingDate;
            const services = (b.services || []).map((s) => s.name).filter(Boolean);
            return (
              <tr key={b._id} className="group align-top transition-colors hover:bg-slate-50">
                <td className="whitespace-nowrap py-3.5 pl-5 pr-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs tabular-nums text-slate-400">{startIndex + i + 1}</span>
                    <Link to={`/admin/bookings/${b._id}`} className="font-mono text-[13px] font-semibold text-slate-900 hover:text-brand-600">
                      #{b._id.slice(-8).toUpperCase()}
                    </Link>
                    {isNew && <span className="rounded bg-brand-500 px-1.5 py-px text-[10px] font-bold uppercase tracking-wide text-white">New</span>}
                  </div>
                  <p className="mt-0.5 pl-6 text-xs text-slate-500" title={new Date(b.createdAt).toLocaleString('en-IN')}>
                    Booked {timeAgo(b.createdAt, now)}
                  </p>
                </td>
                <td className="px-3 py-3.5">
                  <p className="font-medium text-slate-900">{b.customer?.name || 'Customer'}</p>
                  <p className="text-xs text-slate-500">{b.customer?.mobile || b.customer?.email || '—'}</p>
                </td>
                <td className="px-3 py-3.5">
                  <p className="flex items-center gap-1.5 font-medium text-slate-900">
                    <Store size={13} className="shrink-0 text-slate-400" />
                    <span className="max-w-[180px] truncate">{b.shop?.name || 'Unknown shop'}</span>
                  </p>
                  <p className="max-w-[200px] truncate text-xs text-slate-500">
                    {[b.barberName && `with ${b.barberName}`, b.shop?.city].filter(Boolean).join(' · ') || '—'}
                  </p>
                </td>
                <td className="whitespace-nowrap px-3 py-3.5">
                  <p className="font-medium text-slate-900">{fmtDay(slotStart)}</p>
                  <p className="text-xs text-slate-500">
                    {fmtTime(b.timeSlot?.startingTime)}
                    {services.length > 0 && <span className="ml-1 text-slate-400">· {services.length === 1 ? services[0] : `${services.length} services`}</span>}
                  </p>
                </td>
                <td className="px-3 py-3.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${BOOKING_STYLE[b.bookingStatus] || 'bg-slate-50 text-slate-700 ring-slate-500/20'}`}>
                      {cap(b.bookingStatus)}
                    </span>
                    {b.source === 'manual' && <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">Walk-in</span>}
                    {b.rescheduledFrom && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-700">
                        <Repeat2 size={12} /> Rescheduled
                      </span>
                    )}
                    {b.arrivalStatus === 'on_the_way' && <span className="rounded-md bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700">On the way</span>}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {b.bookingStatus === 'cancelled' && b.cancelledBy ? `Cancelled ${CANCEL_LABEL[b.cancelledBy]}` : b.source === 'manual' ? 'Added by shop' : `${TYPE_LABEL[b.paymentType || ''] || 'App'} payment`}
                  </p>
                </td>
                <td className="whitespace-nowrap px-3 py-3.5 text-right">
                  <p className="font-semibold tabular-nums text-slate-900">{inr(b.totalPrice)}</p>
                  <p className={`text-xs font-medium ${PAYMENT_STYLE[b.paymentStatus] || 'text-slate-500'}`}>
                    {PAYMENT_LABEL[b.paymentStatus] || cap(b.paymentStatus)}
                    {(b.amountPaid || 0) > 0 && b.paymentStatus !== 'paid' ? ` · ${inr(b.amountPaid)}` : ''}
                  </p>
                </td>
                <td className="py-3.5 pl-3 pr-5 text-right">
                  <Link
                    to={`/admin/bookings/${b._id}`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white hover:text-brand-600 hover:shadow-sm"
                    aria-label={`Open booking ${b._id.slice(-8).toUpperCase()}`}
                  >
                    <ChevronRight size={18} />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default BookingTable;
