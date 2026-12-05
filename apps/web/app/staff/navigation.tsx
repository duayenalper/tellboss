'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const icons = {
  home: 'M3 10 12 3l9 7v11h-6v-7H9v7H3z',
  tasks: 'M5 5h14v16H5z M9 3h6v4H9 M8 12h8 M8 16h8',
  notifications: 'M5 17h14l-2-4V9a5 5 0 0 0-10 0v4z M10 21h4',
  reports: 'M4 20V4 M4 20h16 M9 16v-5 M14 16V7 M19 16v-9',
  settings: 'M4 6h16 M4 12h16 M4 18h16 M8 3v6 M15 9v6 M10 15v6',
};

export default function StaffNavigation({ requests, reports, settings, notifications }: { requests: boolean; reports: boolean; settings: boolean; notifications: boolean }) {
  const path = usePathname();
  if (['/staff/login', '/staff/invite'].includes(path)) return null;
  const items = [
    { href: '/staff', label: 'Ana sayfa', icon: icons.home, show: true },
    { href: '/staff/requests', label: 'Talepler', icon: icons.tasks, show: requests },
    { href: '/staff/notifications', label: 'Bildirimler', icon: icons.notifications, show: notifications },
    { href: '/staff/manager', label: 'Raporlar', icon: icons.reports, show: reports },
    { href: '/staff/settings', label: 'Ayarlar', icon: icons.settings, show: settings },
  ];
  return <nav className="staff-navigation" aria-label="Personel menüsü">
    <Link className="nav-brand" href="/staff">Tellboss.</Link>
    {items.filter(item => item.show).map(item => <Link key={item.href} href={item.href} prefetch={false}
      aria-current={(item.href === '/staff' ? path === item.href : path === item.href || path.startsWith(item.href + '/')) ? 'page' : undefined}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={item.icon}/></svg>
      <span>{item.label}</span>
    </Link>)}
  </nav>;
}
