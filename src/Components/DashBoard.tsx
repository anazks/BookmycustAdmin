import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  Banknote,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  Footprints,
  Landmark,
  Loader2,
  RefreshCw,
  Store,
  UserRound,
  Users,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { type AdminStats, type TodayOverview, fetchStats, fetchTodayOverview } from '../Apis/Admin-Api';
import HourlyBars from './HourlyBars';

const inr = (n?: number) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const num = (n?: number) => Number(n || 0).toLocaleString('en-IN');
const istHourNow = (d: Date) => new Date(d.getTime() + 5.5 * 3600 * 1000).getUTCHours();

const Dashboard = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [today, setToday] = useState<TodayOverview | null>(null);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const [t, s] = await Promise.all([fetchTodayOverview(), fetchStats().catch(() => null)]);
      if (!t?.success) throw new Error(t?.message);
      setToday(t);
      if (s?.success) setStats(s.stats);
      setUpdatedAt(new Date());
    } catch (e) {
      console.error('Failed to load dashboard:', e);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    // Keep "today" fresh while the dashboard is open
    const t = setInterval(load, 60_000);
    return () => clearInterval(t);
  }, [load]);

  if (loading && !today) {
    return (
      <div className="flex min-h-[400px] items-center justify-center gap-3 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-brand-500" /> Loading dashboard…
      </div>
    );
  }

  const rz = today?.razorpay;
  const bk = today?.bookings;
  const po = today?.payouts;
  const dateLabel = (updatedAt || new Date(0)).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' });

  const bookingTiles: { label: string; value: number | undefined; hint: string; icon: LucideIcon; to: string }[] = [
    { label: 'Booked today', value: bk?.madeToday, hint: 'Paid app bookings made today', icon: CalendarCheck, to: '/admin/bookings?period=today' },
    { label: 'Appointments today', value: bk?.appointmentsToday, hint: `Worth ${inr(bk?.appointmentsValue)}`, icon: CalendarClock, to: '/admin/bookings?dateField=slot&period=today' },
    { label: 'Completed today', value: bk?.completedToday, hint: 'Of today’s appointments', icon: CheckCircle2, to: '/admin/bookings?dateField=slot&period=today&bookingStatus=completed' },
    { label: 'Walk-ins today', value: bk?.walkInsToday, hint: 'Added by shops', icon: Footprints, to: '/admin/bookings?dateField=slot&period=today&source=manual' },
    { label: 'Cancelled today', value: bk?.cancelledToday, hint: 'By customers or shops', icon: XCircle, to: '/admin/bookings?bookingStatus=cancelled' },
  ];

  const platformTiles: { label: string; value: string; icon: LucideIcon; to: string }[] = [
    { label: 'Customers', value: num(stats?.usersCount), icon: UserRound, to: '/admin/users' },
    { label: 'Shops', value: num(stats?.shopsCount), icon: Store, to: '/admin/shops' },
    { label: 'Shop owners', value: num(stats?.shopOwnersCount), icon: Users, to: '/admin/shop-owners' },
  ];

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* Heading */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Today</h1>
            <p className="mt-1 text-sm text-slate-500">{dateLabel} · Indian time</p>
          </div>
          <div className="flex items-center gap-3">
            {updatedAt && (
              <span className="text-xs text-slate-500">
                Updated {updatedAt.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })} · refreshes every minute
              </span>
            )}
            <button
              onClick={load}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-60"
            >
              <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
            </button>
          </div>
        </div>

        {error && (
          <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Couldn't load the latest numbers. Check that the backend is running, then press Refresh.
          </div>
        )}

        {/* Razorpay money today */}
        <section className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-xl bg-slate-900 p-6 text-white shadow-sm lg:col-span-1">
            <div className="flex items-center gap-2 text-slate-300">
              <CreditCard size={18} />
              <p className="text-sm font-medium">Received through Razorpay today</p>
            </div>
            <p className="mt-3 text-4xl font-bold tracking-tight tabular-nums">{inr(rz?.received)}</p>
            <p className="mt-1 text-sm text-slate-400">
              {num(rz?.payments)} payment{rz?.payments === 1 ? '' : 's'}
              {rz && rz.payments > 0 && ` · ${rz.advanceCount} advance, ${rz.fullCount} full`}
            </p>
            <div className="mt-6 space-y-2 border-t border-white/10 pt-4 text-sm">
              <div className="flex justify-between"><span className="text-slate-400">BookMyCuts keeps</span><span className="font-semibold tabular-nums">{inr(rz?.platformKeeps)}</span></div>
              <div className="flex justify-between"><span className="text-slate-400">Owed to shops</span><span className="font-semibold tabular-nums">{inr(rz?.shopShare)}</span></div>
            </div>
            {rz && rz.failed > 0 && (
              <p className="mt-4 flex items-center gap-2 rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-200">
                <AlertTriangle size={14} /> {rz.failed} failed payment attempt{rz.failed === 1 ? '' : 's'} today
              </p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
            <div className="mb-2 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Payments by hour</h2>
                <p className="text-xs text-slate-500">Razorpay money received in each hour today · dashed line = now</p>
              </div>
              <Link to="/admin/transactions" className="shrink-0 text-sm font-medium text-brand-600 hover:text-brand-700">Transactions</Link>
            </div>
            {rz && rz.payments > 0 ? (
              <HourlyBars hourly={rz.hourly} nowHour={istHourNow(updatedAt || new Date(0))} />
            ) : (
              <div className="flex h-44 items-center justify-center rounded-lg bg-slate-50 text-sm text-slate-500">No Razorpay payments yet today.</div>
            )}
          </div>
        </section>

        {/* Money out to shops */}
        <section className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600"><Landmark size={20} /></span>
            <div>
              <p className="text-sm text-slate-500">Paid out to shops today</p>
              <p className="text-2xl font-bold tabular-nums text-slate-900">{inr(po?.settledToday)}</p>
              <p className="text-xs text-slate-500">{num(po?.settledTodayCount)} bank transfer{po?.settledTodayCount === 1 ? '' : 's'} via RazorpayX</p>
            </div>
          </div>
          <div className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-600"><Banknote size={20} /></span>
            <div>
              <p className="text-sm text-slate-500">Withdrawals waiting</p>
              <p className="text-2xl font-bold tabular-nums text-slate-900">{inr(po?.pendingAmount)}</p>
              <p className="text-xs text-slate-500">{num(po?.pendingCount)} request{po?.pendingCount === 1 ? '' : 's'} not yet paid to shops</p>
            </div>
          </div>
        </section>

        {/* Bookings today */}
        <section>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Bookings today</h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            {bookingTiles.map(({ label, value, hint, icon: Icon, to }) => (
              <Link key={label} to={to} className="group rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-slate-300 hover:shadow">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">{label}</p>
                  <Icon size={17} className="text-slate-400 transition group-hover:text-brand-600" />
                </div>
                <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums text-slate-900">{num(value)}</p>
                <p className="mt-0.5 truncate text-xs text-slate-500">{hint}</p>
              </Link>
            ))}
          </div>
        </section>

        {/* Shops today */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Shops today</h2>
              <p className="text-xs text-slate-500">{num(today?.activeShops)} shop{today?.activeShops === 1 ? '' : 's'} with payments, bookings or appointments today</p>
            </div>
            <Link to="/admin/shops" className="text-sm font-medium text-brand-600 hover:text-brand-700">All shops</Link>
          </div>
          {today && today.shops.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/80 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th className="py-2.5 pl-5 pr-3">Shop</th>
                    <th className="px-3 py-2.5 text-right">Razorpay received</th>
                    <th className="px-3 py-2.5 text-right">Booked today</th>
                    <th className="px-3 py-2.5 text-right">Appointments</th>
                    <th className="px-3 py-2.5 text-right">Completed</th>
                    <th className="px-3 py-2.5 text-right">Walk-ins</th>
                    <th className="py-2.5 pl-3 pr-5 text-right">Cancelled</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {today.shops.map((s) => (
                    <tr key={s.shopId || s.name} className="hover:bg-slate-50">
                      <td className="py-3 pl-5 pr-3">
                        {s.shopId ? (
                          <Link to={`/admin/shops/${s.shopId}`} className="group inline-flex items-center gap-1 font-medium text-slate-900 hover:text-brand-600">
                            {s.name}
                            <ArrowUpRight size={13} className="opacity-0 transition group-hover:opacity-100" />
                          </Link>
                        ) : (
                          <span className="font-medium text-slate-900">{s.name}</span>
                        )}
                        {s.city && <p className="text-xs text-slate-500">{s.city}</p>}
                      </td>
                      <td className="px-3 py-3 text-right">
                        <p className="font-semibold tabular-nums text-slate-900">{inr(s.received)}</p>
                        {s.payments > 0 && <p className="text-xs text-slate-500">{s.payments} payment{s.payments === 1 ? '' : 's'}</p>}
                      </td>
                      <td className="px-3 py-3 text-right tabular-nums text-slate-700">{s.bookingsMade}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-slate-700">{s.appointments}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-slate-700">{s.completed}</td>
                      <td className="px-3 py-3 text-right tabular-nums text-slate-700">{s.walkIns}</td>
                      <td className={`py-3 pl-3 pr-5 text-right tabular-nums ${s.cancelled ? 'font-semibold text-red-600' : 'text-slate-700'}`}>{s.cancelled}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-slate-200 bg-slate-50/60 font-semibold text-slate-900">
                    <td className="py-2.5 pl-5 pr-3">Total</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{inr(rz?.received)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{num(bk?.madeToday)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{num(bk?.appointmentsToday)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{num(bk?.completedToday)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{num(bk?.walkInsToday)}</td>
                    <td className="py-2.5 pl-3 pr-5 text-right tabular-nums">{num(bk?.cancelledToday)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <p className="px-5 py-10 text-center text-sm text-slate-500">No shop activity yet today.</p>
          )}
        </section>

        {/* Platform totals */}
        <section>
          <h2 className="mb-3 text-sm font-semibold text-slate-900">Platform</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {platformTiles.map(({ label, value, icon: Icon, to }) => (
              <Link key={label} to={to} className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-brand-500/40">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition group-hover:bg-brand-50 group-hover:text-brand-600">
                  <Icon size={18} />
                </span>
                <div>
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="text-xl font-bold tabular-nums text-slate-900">{value}</p>
                </div>
                <ArrowUpRight size={16} className="ml-auto text-slate-300 transition group-hover:text-brand-600" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
