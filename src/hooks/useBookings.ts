import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fetchBookings } from "../Apis/Admin-Api";

export type BookingFilterState = {
  page: number;
  limit: number;
  sort: string;
  search: string;
  dateField: string; // 'booked' | 'slot'
  period: string;
  date: string;
  startDate: string;
  endDate: string;
  bookingStatus: string;
  paymentStatus: string;
  paymentType: string;
  source: string;
  cancelledBy: string;
  arrivalStatus: string;
  rescheduled: string;
};

export const DEFAULT_FILTERS: BookingFilterState = {
  page: 1,
  limit: 20,
  sort: "newest",
  search: "",
  dateField: "booked",
  period: "",
  date: "",
  startDate: "",
  endDate: "",
  bookingStatus: "",
  paymentStatus: "",
  paymentType: "",
  source: "",
  cancelledBy: "",
  arrivalStatus: "",
  rescheduled: "",
};

export type AdminBooking = {
  _id: string;
  createdAt: string;
  bookingDate: string;
  timeSlot?: { startingTime?: string; endingTime?: string };
  bookingStatus: "pending" | "confirmed" | "completed" | "cancelled";
  paymentStatus: "unpaid" | "partial" | "paid" | "refunded" | "failed";
  paymentType?: "advance" | "full" | "cod";
  source?: "app" | "manual";
  services?: { name?: string; price?: number }[];
  totalPrice?: number;
  amountPaid?: number;
  remainingAmount?: number;
  cancelledBy?: "user" | "shop" | "system";
  arrivalStatus?: "none" | "reminded" | "on_the_way" | "cancelled";
  rescheduledFrom?: string | null;
  customer: { name: string; mobile: string; email: string };
  shop: { name?: string; city?: string } | null;
  barberName: string | null;
};

export type BookingCounts = { all: number; pending: number; confirmed: number; completed: number; cancelled: number };

/** Filters live in the URL, so they survive opening a booking and coming back. */
const useBookings = () => {
  const [params, setParams] = useSearchParams();

  const filters = useMemo<BookingFilterState>(() => {
    const f: BookingFilterState = { ...DEFAULT_FILTERS };
    (Object.keys(DEFAULT_FILTERS) as (keyof BookingFilterState)[]).forEach((k) => {
      const v = params.get(k);
      if (v === null) return;
      if (k === "page" || k === "limit") (f[k] as number) = Math.max(1, Number(v) || DEFAULT_FILTERS[k]);
      else (f[k] as string) = v;
    });
    return f;
  }, [params]);

  const setFilters = useCallback(
    (patch: Partial<BookingFilterState> | ((prev: BookingFilterState) => BookingFilterState)) => {
      const next = typeof patch === "function" ? patch(filters) : { ...filters, ...patch };
      const sp = new URLSearchParams();
      (Object.keys(next) as (keyof BookingFilterState)[]).forEach((k) => {
        if (String(next[k]) !== String(DEFAULT_FILTERS[k]) && next[k] !== "") sp.set(k, String(next[k]));
      });
      setParams(sp, { replace: true });
    },
    [filters, setParams]
  );

  const [bookings, setBookings] = useState<AdminBooking[]>([]);
  const [counts, setCounts] = useState<BookingCounts>({ all: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0 });
  const [totals, setTotals] = useState({ value: 0, paid: 0 });
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [loadedAt, setLoadedAt] = useState<Date | null>(null);

  useEffect(() => {
    let cancelled = false;
    const query: Record<string, string | number> = {};
    (Object.keys(filters) as (keyof BookingFilterState)[]).forEach((k) => {
      if (filters[k] !== "") query[k] = filters[k];
    });
    setLoading(true);
    setError(null);
    fetchBookings(query)
      .then((data) => {
        if (cancelled) return;
        if (!data?.success) throw new Error(data?.message || "Failed to fetch bookings");
        setBookings(data.bookings || []);
        setCounts(data.counts || { all: 0, pending: 0, confirmed: 0, completed: 0, cancelled: 0 });
        setTotals(data.totals || { value: 0, paid: 0 });
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 1);
        setLoadedAt(new Date());
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("Failed to fetch bookings", err);
        setError(err?.response?.data?.message || err?.message || "Failed to fetch bookings");
        setBookings([]);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [filters, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);

  return { bookings, counts, totals, total, totalPages, loading, error, filters, setFilters, reload, loadedAt };
};

export default useBookings;
