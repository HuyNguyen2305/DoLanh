'use client';

import { Heart, Plus, Search, UserRound } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { vi } from '@/messages/vi';

/** Links at the top on wide screens, and a tab bar at the bottom on phones. */
export function SiteNav({ userName, savedCount }: { userName?: string; savedCount: number }) {
  const path = usePathname();
  const links = [
    { href: '/', label: vi.nav.browse, Icon: Search },
    { href: '/da-luu', label: vi.nav.saved(savedCount), Icon: Heart },
    { href: '/dang-ban', label: vi.nav.sell, Icon: Plus },
    userName
      ? { href: '/tai-khoan', label: userName, Icon: UserRound }
      : { href: '/dang-nhap', label: vi.signIn.title, Icon: UserRound },
  ];
  return (
    <nav aria-label={vi.nav.label} className="site-nav">
      {links.map(({ href, label, Icon }) => (
        <Link key={href} href={href} aria-current={path === href ? 'page' : undefined}>
          <Icon aria-hidden size={20} />
          <span>{label}</span>
        </Link>
      ))}
    </nav>
  );
}
