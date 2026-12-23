import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  BadgeCheck,
  Banknote,
  CalendarClock,
  CheckCircle2,
  CircleDashed,
  Clock,
  Copy,
  Hourglass,
  Loader2,
  Phone,
  RefreshCw,
  Repeat2,
  Scissors,
  Store,
  UserRound,
  Wallet,
  XCircle,
  type LucideIcon,
} from 'lucide-react';
import { fetchAdminBookingDetail, type AdminBookingDetail } from '../Apis/Admin-Api';

const inr = (n?: number) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
const fmt = (d?: string | null, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) =>
  d ? new Date(d).toLocaleString('en-IN', { ...opts, timeZone: 'Asia/Kolkata' }) : '—';
const fmtTime = (d?: string) => (d ? new Date(d).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' }) : '');

// ── Status hero: one clear answer to "what happened to this booking?" ──
const STATUS_HERO: Record<string, { icon: LucideIcon; tone: string; title: string }> = {
  completed: { icon: CheckCircle2, tone: 'border-emerald-200 bg-emerald-50 text-emerald-800', title: 'Completed' },
  confirmed: { icon: BadgeCheck, tone: 'border-blue-200 bg-blue-50 text-blue-800', title: 'Confirmed' },
  pending: { icon: Hourglass, tone: 'border-amber-200 bg-amber-50 text-amber-800', title: 'Awaiting payment' },
  cancelled: { icon: XCircle, tone: 'border-red-200 bg-red-50 text-red-800', title: 'Cancelled' },
};

const SHOP_STATE: Record<AdminBookingDetail['shopStatus']['state'], { icon: LucideIcon; tone: string; badge: string }> = {
  settled: { icon: CheckCircle2, tone: 'border-emerald-200 bg-emerald-50', badge: 'bg-emerald-600 text-white' },
  wallet: { icon: Wallet, tone: 'border-blue-200 bg-blue-50', badge: 'bg-blue-600 text-white' },
  processing: { icon: Loader2, tone: 'border-amber-200 bg-amber-50', badge: 'bg-amber-500 text-white' },
  failed: { icon: AlertTriangle, tone: 'border-red-200 bg-red-50', badge: 'bg-red-600 text-white' },
  missing: { icon: AlertTriangle, tone: 'border-red-200 bg-red-50', badge: 'bg-red-600 text-white' },
  direct: { icon: Banknote, tone: 'border-slate-200 bg-slate-50', badge: 'bg-slate-700 text-white' },
  moved: { icon: Repeat2, tone: 'border-violet-200 bg-violet-50', badge: 'bg-violet-600 text-white' },
  none: { icon: CircleDashed, tone: 'border-slate-200 bg-slate-50', badge: 'bg-slate-500 text-white' },
};
const SHOP_BADGE: Record<AdminBookingDetail['shopStatus']['state'], string> = {
  settled: 'Received',
  wallet: 'Credited, not withdrawn',
  processing: 'Payout in progress',
  failed: 'Payout failed',
  missing: 'Not credited',
  direct: 'Paid at shop',
  moved: 'Credited on original',
  none: 'Nothing owed',
};

const Card = ({ title, children, action }: { title: string; children: React.ReactNode; action?: React.ReactNode }) => (
  <section className="rounded-xl border border-slate-200 bg-white shadow-sm">
    <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
      <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
      {action}
    </div>
    <div className="p-5">{children}</div>
  </section>
);

const Row = ({ label, value, strong, muted }: { label: string; value: React.ReactNode; strong?: boolean; muted?: boolean }) => (
  <div className="flex items-baseline justify-between gap-4 py-1.5 text-sm">
    <span className={muted ? 'text-slate-400' : 'text-slate-500'}>{label}</span>
    <span className={`text-right tabular-nums ${strong ? 'font-bold text-slate-900' : muted ? 'text-slate-400' : 'font-medium text-slate-800'}`}>{value}</span>
  </div>
);

const BookingDetails = () => {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<AdminBookingDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetchAdminBookingDetail(id);
      if (!res?.success) throw new Error(res?.message || 'Failed to load booking');
      setData(res);
    } catch (e) {
      const err = e as { response?: { data?: { message?: string } }; message?: string };
      setError(err?.response?.data?.message || err?.message || 'Failed to load booking');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const copy = (text: string) => {
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(text);
      setTimeout(() => setCopied(null), 1500);
    });
  };

  if (loading && !data) {
    return (
      <div className="flex min-h-[400px] items-center justify-center gap-3 text-sm text-slate-500">
        <Loader2 className="h-5 w-5 animate-spin text-brand-500" /> Loading booking…
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-red-500" />
        <p className="mt-3 font-semibold text-slate-900">Couldn’t load this booking</p>
        <p className="mt-1 text-sm text-slate-500">{error}</p>
        <div className="mt-5 flex justify-center gap-2">
          <Link to="/admin/bookings" className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">Back to bookings</Link>
          <button onClick={load} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800">Try again</button>
        </div>
      </div>
    );
  }

  const { booking: b, customer, shop, owner, barber, money, shopStatus, earning, withdrawal, timeline, paymentLogs } = data;
  const hero = STATUS_HERO[b.bookingStatus] || STATUS_HERO.pending;
  const HeroIcon = hero.icon;
  const shopTone = SHOP_STATE[shopStatus.state];
  const ShopIcon = shopTone.icon;
  const isManual = b.source === 'manual';
  const cancelledBy = b.cancelledBy ? ({ user: 'the customer', shop: 'the shop', system: 'the system (payment not completed in time)' } as Record<string, string>)[b.cancelledBy] : undefined;

  let heroDetail = '';
  if (b.bookingStatus === 'completed') heroDetail = `The shop marked the service as done${b.completedAt ? ` on ${fmt(b.completedAt)}` : ''}.`;
  else if (b.bookingStatus === 'confirmed') heroDetail = b.slotPassed ? 'The appointment time has passed but the shop hasn’t marked it completed yet.' : 'Paid and confirmed. Waiting for the appointment.';
  else if (b.bookingStatus === 'pending') heroDetail = 'The customer started booking but hasn’t paid. Unpaid bookings cancel automatically after 15 minutes.';
  else if (b.bookingStatus === 'cancelled') heroDetail = `Cancelled${cancelledBy ? ` by ${cancelledBy}` : ''}${b.cancelledAt ? ` on ${fmt(b.cancelledAt)}` : ''}.${b.cancelReason ? ` Reason: ${b.cancelReason}` : ''}`;

  return (
    <div className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <div className="mx-auto max-w-6xl space-y-5">
        {/* Heading */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link to="/admin/bookings" className="mb-2 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-800">
              <ArrowLeft size={15} /> All bookings
            </Link>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-mono text-2xl font-bold tracking-tight text-slate-900">#{b.code}</h1>
              <button onClick={() => copy(b._id)} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600" title="Copy full booking ID">
                <Copy size={14} />
              </button>
              {copied === b._id && <span className="text-xs text-emerald-600">Copied</span>}
              {isManual && <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">Walk-in</span>}
              {b.rescheduledFrom && <span className="rounded-md bg-violet-50 px-2 py-0.5 text-xs font-medium text-violet-700">Rescheduled</span>}
            </div>
            <p className="mt-1 text-sm text-slate-500">Booked {fmt(b.createdAt)} · {isManual ? 'added by the shop' : 'via the customer app'}</p>
          </div>
          <button onClick={load} disabled={loading} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60">
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        </div>

        {/* Two answers at the top: booking status + did the shop get paid */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className={`rounded-xl border p-5 ${hero.tone}`}>
            <div className="flex items-center gap-2">
              <HeroIcon size={20} />
              <p className="text-xs font-semibold uppercase tracking-wide opacity-80">Booking status</p>
            </div>
            <p className="mt-2 text-2xl font-bold">{hero.title}</p>
            <p className="mt-1 text-sm opacity-90">{heroDetail}</p>
          </div>
          <div className={`rounded-xl border p-5 text-slate-800 ${shopTone.tone}`}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShopIcon size={20} className={shopStatus.state === 'processing' ? 'animate-spin' : ''} />
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-600">Did the shop get the money?</p>
              </div>
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${shopTone.badge}`}>{SHOP_BADGE[shopStatus.state]}</span>
            </div>
            <p className="mt-2 text-2xl font-bold text-slate-900">{shopStatus.title}</p>
            <p className="mt-1 text-sm text-slate-700">{shopStatus.detail}</p>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {/* Left: money + timeline */}
          <div className="space-y-5 lg:col-span-2">
            <Card title="Money breakdown">
              <div className="grid gap-6 sm:grid-cols-2">
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Customer</p>
                  <Row label="Booking value" value={inr(money.totalPrice)} strong />
                  <Row label={isManual ? 'Paid online' : `Paid online${b.paymentType ? ` (${b.paymentType === 'full' ? 'full' : 'advance'})` : ''}`} value={inr(money.paidOnline)} muted={money.paidOnline === 0} />
                  <Row
                    label={b.bookingStatus === 'completed' ? 'Paid at the shop' : b.bookingStatus === 'cancelled' ? 'To pay at the shop' : 'Due at the shop'}
                    value={b.bookingStatus === 'cancelled' ? '— (cancelled)' : inr(b.bookingStatus === 'completed' ? money.collectedAtShop : money.toCollectAtShop)}
                    muted={b.bookingStatus === 'cancelled'}
                  />
                  <p className="mt-2 text-xs text-slate-500">
                    Payment status: <span className="font-semibold text-slate-700">{b.paymentStatus}</span>
                  </p>
                </div>
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-400">Split of the online payment</p>
                  <Row label="Platform fee" value={inr(money.platformFee)} muted={money.platformFee === 0} />
                  <Row label="· BookMyCuts keeps" value={inr(money.platformKeeps)} muted={money.platformKeeps === 0} />
                  <Row label="· Bonus to shop" value={inr(money.bonus)} muted={money.bonus === 0} />
                  <Row label="Service amount to shop" value={inr(money.serviceViaPlatform)} muted={money.serviceViaPlatform === 0} />
                  <div className="mt-1 border-t border-slate-100 pt-1">
                    <Row
                      label="Shop’s online share"
                      value={shopStatus.state === 'missing' ? `${inr(money.expectedShopShare)} expected` : inr(money.shopOnlineShare)}
                      strong
                    />
                  </div>
                </div>
              </div>
              {!isManual && money.toCollectAtShop > 0 && b.bookingStatus !== 'cancelled' && (
                <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                  The shop collects the remaining <span className="font-semibold">{inr(money.toCollectAtShop)}</span> from the customer in person; it does not pass through BookMyCuts.
                  {b.bookingStatus === 'completed' ? ' The booking is completed, so this has been collected.' : ''}
                </p>
              )}
            </Card>

            <Card title="Shop payout">
              {earning || withdrawal ? (
                <div className="space-y-3">
                  {earning && (
                    <div className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 p-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Credited to shop wallet</p>
                        <p className="text-xs text-slate-500">
                          {fmt(earning.createdAt)} · service {inr(earning.serviceAmount)} + bonus {inr(earning.bonusAmount)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold tabular-nums text-slate-900">{inr(earning.amount)}</p>
                        <p className="text-xs capitalize text-slate-500">{earning.status === 'pending' ? 'not withdrawn' : earning.status}</p>
                      </div>
                    </div>
                  )}
                  {withdrawal ? (
                    <div className="flex items-start justify-between gap-4 rounded-lg border border-slate-200 p-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-900">Withdrawal to bank</p>
                        <p className="text-xs text-slate-500">
                          Requested {fmt(withdrawal.createdAt)}
                          {withdrawal.status === 'settled' && ` · paid ${fmt(withdrawal.updatedAt)}`}
                        </p>
                        {withdrawal.utr && (
                          <p className="mt-1 text-xs text-slate-600">
                            UTR <span className="font-mono font-semibold">{withdrawal.utr}</span>
                          </p>
                        )}
                        {withdrawal.failureReason && <p className="mt-1 text-xs text-red-600">{withdrawal.failureReason}</p>}
                      </div>
                      <div className="text-right">
                        <p className="font-bold tabular-nums text-slate-900">{inr(withdrawal.amount)}</p>
                        <p className="text-xs text-slate-500">includes this booking · <span className="capitalize">{withdrawal.status}</span></p>
                      </div>
                    </div>
                  ) : (
                    earning && <p className="text-xs text-slate-500">The shop hasn’t requested a withdrawal that includes this booking yet.</p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  {isManual ? 'Walk-in bookings are paid directly to the shop, so there is no payout.' : 'No payout record for this booking.'}
                </p>
              )}
            </Card>

            <Card title="Status history">
              <ol className="relative space-y-4 border-l border-slate-200 pl-5">
                {timeline.map((t) => {
                  const bad = t.key === 'cancelled';
                  const good = t.key === 'completed' || (t.key === 'withdrawal' && t.label.includes('paid to bank'));
                  return (
                    <li key={t.key} className="relative">
                      <span
                        className={`absolute -left-[27px] top-1 h-3 w-3 rounded-full ring-4 ring-white ${bad ? 'bg-red-500' : good ? 'bg-emerald-500' : 'bg-brand-500'}`}
                      />
                      <p className="text-sm font-medium text-slate-900">{t.label}</p>
                      <p className="text-xs text-slate-500">{t.at ? fmt(t.at) : 'Time not recorded'}</p>
                      {t.note && <p className="mt-0.5 text-xs text-slate-600">{t.note}</p>}
                    </li>
                  );
                })}
              </ol>
            </Card>

            {(b.paymentId || b.razorpayOrderId || paymentLogs.length > 0) && (
              <Card title="Payment records">
                <div className="mb-3 grid gap-2 text-sm sm:grid-cols-2">
                  {b.razorpayOrderId && (
                    <p className="text-slate-500">Order <span className="font-mono text-xs text-slate-800">{b.razorpayOrderId}</span></p>
                  )}
                  {b.paymentId && (
                    <p className="text-slate-500">Payment <span className="font-mono text-xs text-slate-800">{b.paymentId}</span></p>
                  )}
                </div>
                {paymentLogs.length > 0 && (
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-100 text-left text-xs font-semibold uppercase tracking-wide text-slate-400">
                          <th className="py-2 pr-3">Step</th>
                          <th className="px-3 py-2">Result</th>
                          <th className="px-3 py-2 text-right">Amount</th>
                          <th className="py-2 pl-3">Time</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {paymentLogs.map((l) => (
                          <tr key={l._id}>
                            <td className="py-2 pr-3 text-slate-700">{l.stage.replace(/_/g, ' ').toLowerCase()}</td>
                            <td className="px-3 py-2">
                              <span className={`text-xs font-semibold ${l.status === 'SUCCESS' ? 'text-emerald-700' : l.status === 'FAILED' ? 'text-red-700' : 'text-amber-700'}`}>
                                {l.status.toLowerCase()}
                              </span>
                              {l.errorMessage && <p className="text-xs text-red-600">{l.errorMessage}</p>}
                            </td>
                            <td className="px-3 py-2 text-right tabular-nums text-slate-700">{l.amount != null ? inr(l.amount) : '—'}</td>
                            <td className="whitespace-nowrap py-2 pl-3 text-xs text-slate-500">{fmt(l.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* Right: appointment + people */}
          <div className="space-y-5">
            <Card title="Appointment">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600">
                  <CalendarClock size={18} />
                </span>
                <div>
                  <p className="font-semibold text-slate-900">{fmt(b.timeSlot?.startingTime || b.bookingDate, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  <p className="text-sm text-slate-500">
                    {fmtTime(b.timeSlot?.startingTime)}
                    {b.timeSlot?.endingTime ? ` – ${fmtTime(b.timeSlot.endingTime)}` : ''}
                    {b.totalDuration ? ` · ${b.totalDuration} min` : ''}
                  </p>
                </div>
              </div>
              <ul className="mt-4 divide-y divide-slate-100 rounded-lg border border-slate-100">
                {b.services.length === 0 && <li className="px-3 py-2 text-sm text-slate-500">No services listed</li>}
                {b.services.map((s, i) => (
                  <li key={i} className="flex items-center justify-between gap-3 px-3 py-2 text-sm">
                    <span className="flex items-center gap-2 text-slate-800">
                      <Scissors size={14} className="text-slate-400" /> {s.name || 'Service'}
                      {s.duration ? <span className="text-xs text-slate-400">{s.duration} min</span> : null}
                    </span>
                    <span className="tabular-nums font-medium text-slate-900">{inr(s.price)}</span>
                  </li>
                ))}
              </ul>
              {(b.rescheduledFrom || b.rescheduledTo || b.rescheduleCredit?.eligible) && (
                <div className="mt-4 space-y-1.5 rounded-lg bg-violet-50 px-3 py-2 text-xs text-violet-800">
                  {b.rescheduledFrom && (
                    <p>
                      Rescheduled from{' '}
                      <Link to={`/admin/bookings/${b.rescheduledFrom._id}`} className="font-mono font-semibold underline">#{b.rescheduledFrom.code}</Link>
                    </p>
                  )}
                  {b.rescheduledTo && (
                    <p>
                      Payment moved to{' '}
                      <Link to={`/admin/bookings/${b.rescheduledTo._id}`} className="font-mono font-semibold underline">#{b.rescheduledTo.code}</Link>
                      {' '}({b.rescheduledTo.bookingStatus})
                    </p>
                  )}
                  {b.rescheduleCredit?.eligible && !b.rescheduleCredit.used && <p>Free reschedule available ({inr(b.rescheduleCredit.amount)}), not used yet.</p>}
                </div>
              )}
            </Card>

            <Card title="Customer">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500"><UserRound size={18} /></span>
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{customer.name}</p>
                  {customer.mobile && <p className="flex items-center gap-1.5 text-sm text-slate-600"><Phone size={13} /> {customer.mobile}</p>}
                  {customer.email && <p className="truncate text-sm text-slate-500">{customer.email}</p>}
                  {!customer.id && <p className="mt-1 text-xs text-slate-400">Not an app user (added by the shop)</p>}
                </div>
              </div>
            </Card>

            <Card
              title="Shop"
              action={shop && <Link to={`/admin/shops/${shop.id}`} className="text-xs font-semibold text-brand-600 hover:text-brand-700">Open shop</Link>}
            >
              {shop ? (
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-500"><Store size={18} /></span>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">{shop.name}</p>
                      <p className="text-sm text-slate-500">{[shop.city, shop.address].filter(Boolean).join(' · ') || '—'}</p>
                      {shop.mobile && <p className="flex items-center gap-1.5 text-sm text-slate-600"><Phone size={13} /> {shop.mobile}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-sm">
                    <div>
                      <p className="text-xs text-slate-400">Barber</p>
                      <p className="font-medium text-slate-800">{barber?.name || 'Shop owner / any'}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-400">Owner</p>
                      {owner ? (
                        <Link to={`/admin/shop-owners/${owner.id}`} className="font-medium text-slate-800 hover:text-brand-600">{owner.name || 'Owner'}</Link>
                      ) : (
                        <p className="font-medium text-slate-800">—</p>
                      )}
                      {owner?.mobile && <p className="text-xs text-slate-500">{owner.mobile}</p>}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">Shop no longer exists.</p>
              )}
            </Card>

            {b.bookingStatus === 'cancelled' && (
              <div className="flex items-start gap-2 rounded-xl border border-slate-200 bg-white p-4 text-xs text-slate-600 shadow-sm">
                <Ban size={16} className="mt-0.5 shrink-0 text-slate-400" />
                <p>Cancelled bookings aren’t refunded automatically. If the customer should get money back, it has to be refunded from the Razorpay dashboard.</p>
              </div>
            )}
            {b.bookingStatus === 'confirmed' && b.slotPassed && (
              <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-800">
                <Clock size={16} className="mt-0.5 shrink-0" />
                <p>The appointment is over but still “confirmed”. The shop may have forgotten to mark it completed.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetails;
