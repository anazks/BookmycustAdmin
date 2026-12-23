import {
  Bell,
  CalendarCheck,
  Crown,
  LayoutDashboard,
  Palette,
  ReceiptIndianRupee,
  Store,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';

export type NavItem = { path: string; label: string; icon: LucideIcon; match?: string[] };

export const NAV_SECTIONS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Overview',
    items: [{ path: '/admin', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'Marketplace',
    items: [
      { path: '/admin/shops', label: 'Shops', icon: Store, match: ['/admin/shops-detail', '/admin/shop-booking', '/admin/shop-service', '/admin/shop-barbers'] },
      { path: '/admin/premium-shops', label: 'Premium shops', icon: Crown },
      { path: '/admin/shop-owners', label: 'Shop owners', icon: Users },
      { path: '/admin/users', label: 'Customers', icon: UserRound },
    ],
  },
  {
    title: 'Operations',
    items: [
      { path: '/admin/bookings', label: 'Bookings', icon: CalendarCheck },
      { path: '/admin/transactions', label: 'Transactions', icon: ReceiptIndianRupee },
    ],
  },
  {
    title: 'Engagement',
    items: [
      { path: '/admin/customization', label: 'App customization', icon: Palette },
      { path: '/admin/notifications', label: 'Notifications', icon: Bell },
    ],
  },
];

/** Active when the route is the item itself or one of its detail pages. */
export const isNavActive = (pathname: string, item: NavItem) => {
  if (item.path === '/admin') return pathname === '/admin' || pathname === '/admin/';
  return [item.path, ...(item.match || [])].some((p) => pathname === p || pathname.startsWith(p + '/'));
};
