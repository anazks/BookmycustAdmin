import type { BookingFilterState } from '../hooks/useBookings';

export const BOOKED_PERIODS = [
  { label: 'Today', value: 'today' },
  { label: 'Yesterday', value: 'yesterday' },
  { label: 'Last 7 days', value: 'lastWeek' },
  { label: 'Last 30 days', value: 'lastMonth' },
  { label: 'This month', value: 'thisMonth' },
];
export const SLOT_PERIODS = [
  { label: 'Upcoming', value: 'upcoming' },
  { label: 'Today', value: 'today' },
  { label: 'Tomorrow', value: 'tomorrow' },
  { label: 'Yesterday', value: 'yesterday' },
  { label: 'Last 7 days', value: 'lastWeek' },
  { label: 'This month', value: 'thisMonth' },
];

export const SELECTS: { key: keyof BookingFilterState; label: string; options: [string, string][] }[] = [
  { key: 'paymentStatus', label: 'Payment', options: [['paid', 'Paid'], ['partial', 'Partially paid'], ['unpaid', 'Unpaid'], ['refunded', 'Refunded'], ['failed', 'Failed']] },
  { key: 'paymentType', label: 'Payment type', options: [['advance', 'Advance'], ['full', 'Full payment'], ['cod', 'Pay at shop']] },
  { key: 'source', label: 'Booked via', options: [['app', 'Customer app'], ['manual', 'Shop (walk-in / phone)']] },
  { key: 'cancelledBy', label: 'Cancelled by', options: [['user', 'Customer'], ['shop', 'Shop'], ['system', 'System (unpaid timeout)']] },
  { key: 'arrivalStatus', label: 'Arrival', options: [['reminded', 'Reminder sent'], ['on_the_way', 'On the way'], ['cancelled', 'Cancelled from reminder']] },
];

export const SORTS: [string, string][] = [
  ['newest', 'Newest booked first'],
  ['oldest', 'Oldest booked first'],
  ['slotSoonest', 'Appointment: soonest first'],
  ['slotLatest', 'Appointment: latest first'],
  ['amountHigh', 'Amount: high to low'],
];
