'use client';

import { Bell, Heart, Plus, Search, UserRound, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { vi } from '@/messages/vi';
import { useFresh } from './use-fresh';

type NavLink = {
  href: string;
  label: string;
  Icon: LucideIcon;
  className?: string;
  unread?: number;
};

/** Links in the header on wide screens, and a tab bar at the bottom on phones. */
export function SiteNav({ userName, savedCount }: { userName?: string; savedCount: number }) {
  const path = usePathname();
  const news = useFresh<{ unread: number }>(userName ? '/thong-bao/so' : undefined);
  const links: NavLink[] = [
    // The logo and the search field already lead there on wide screens.
    { href: '/', label: vi.nav.browse, Icon: Search, className: 'phone-only' },
    { href: '/da-luu', label: vi.nav.saved(savedCount), Icon: Heart },
    ...(userName
      ? [
          {
            href: '/thong-bao',
            label: vi.news.title,
            Icon: Bell,
            className: 'nav-news',
            unread: news.data?.unread,
          },
        ]
      : []),
    userName
      ? { href: '/tai-khoan', label: userName, Icon: UserRound }
      : { href: '/dang-nhap', label: vi.signIn.title, Icon: UserRound },
    { href: '/dang-ban', label: vi.nav.sell, Icon: Plus, className: 'nav-sell' },
  ];
  return (
    <nav aria-label={vi.nav.label} className="site-nav">
      {links.map(({ href, label, Icon, className, unread = 0 }) => (
        <Link
          key={href}
          href={href}
          className={className}
          aria-label={unread > 0 ? vi.news.link(unread) : undefined}
          aria-current={path === href ? 'page' : undefined}
        >
          <Icon aria-hidden size={20} />
          <span>{label}</span>
          {unread > 0 && <b aria-hidden>{unread > 9 ? '9+' : unread}</b>}
        </Link>
      ))}
    </nav>
  );
}
