import {
  Ban,
  CalendarClock,
  ChevronRight,
  MessageCircle,
  Package,
  ShieldCheck,
  SlidersHorizontal,
} from 'lucide-react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import styles from '@/features/accounts/accounts.module.css';
import { signOut } from '@/features/accounts/actions';
import { NameForm } from '@/features/accounts/name-form';
import { getHolds, isWaitingFor } from '@/features/handovers/holds';
import { localPhone } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.nav.account };

export default async function AccountPage() {
  const user = await getUser();
  if (!user?.displayName) redirect(signInPath('/tai-khoan'));
  // The rest of the account must work even when this does not.
  const waiting = await getHolds().then(
    (holds) => holds.filter(isWaitingFor).length,
    () => 0,
  );
  const { hints } = vi.account;
  const menu = [
    { href: '/do-cua-toi', label: vi.items.title, hint: hints.items, Icon: Package },
    { href: '/dat-giu', label: vi.hold.link(waiting), hint: hints.holds, Icon: CalendarClock },
    { href: '/tin-nhan', label: vi.chat.title, hint: hints.chat, Icon: MessageCircle },
    { href: '/da-chan', label: vi.block.title, hint: hints.blocks, Icon: Ban },
  ];
  if (user.role === 'admin') {
    menu.push({
      href: '/quan-tri',
      label: vi.admin.title,
      hint: hints.admin,
      Icon: SlidersHorizontal,
    });
  }
  return (
    <div className="form-page page">
      <section className={styles.who}>
        <h1>{vi.hello(user.displayName)}</h1>
        {user.suspension && (
          <p className="status-down">{vi.report.youAreSuspended(user.suspension)}</p>
        )}
        {user.verified && (
          <p className={styles.verified}>
            <ShieldCheck aria-hidden size={20} />
            {vi.verify.badge}
          </p>
        )}
        <p className={styles.phone}>{localPhone(user.phone)}</p>
        <p className={styles.hint}>{vi.account.phone}</p>
        {/* A new name closes the form again. */}
        <details className="more" key={user.displayName}>
          <summary>{vi.account.rename}</summary>
          <NameForm next="/tai-khoan" name={user.displayName} />
        </details>
      </section>
      {!user.verified && (
        <section className={styles.verify}>
          <p>{vi.verify.why}</p>
          <Link href="/xac-minh" className="button">
            {vi.verify.link}
          </Link>
        </section>
      )}
      <nav aria-label={vi.account.menu} className={styles.menu}>
        <ul>
          {menu.map(({ href, label, hint, Icon }) => (
            <li key={href}>
              <Icon aria-hidden size={24} />
              <div>
                <Link href={href}>{label}</Link>
                <p className={styles.hint}>{hint}</p>
              </div>
              <ChevronRight aria-hidden size={20} />
            </li>
          ))}
        </ul>
      </nav>
      <form action={signOut}>
        <button className="button-plain">{vi.signOut}</button>
      </form>
    </div>
  );
}
