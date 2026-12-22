import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { signOut } from '@/features/accounts/actions';
import { getHolds, isWaitingFor } from '@/features/handovers/holds';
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
  return (
    <div className="narrow page">
      <h1>{vi.hello(user.displayName)}</h1>
      <p>{user.phone}</p>
      {user.suspension && (
        <p className="status-down">{vi.report.youAreSuspended(user.suspension)}</p>
      )}
      {user.verified ? (
        <p className="status-ok">{vi.verify.badge}</p>
      ) : (
        <p>
          <Link href="/xac-minh">{vi.verify.link}</Link>
        </p>
      )}
      <p>
        <Link href="/do-cua-toi">{vi.items.title}</Link>
      </p>
      <p>
        <Link href="/dat-giu">{vi.hold.link(waiting)}</Link>
      </p>
      <p>
        <Link href="/tin-nhan">{vi.chat.title}</Link>
      </p>
      <p>
        <Link href="/da-chan">{vi.block.title}</Link>
      </p>
      {user.role === 'admin' && (
        <>
          <p>
            <Link href="/quan-tri">{vi.review.title}</Link>
          </p>
          <p>
            <Link href="/quan-tri/bao-cao">{vi.report.list}</Link>
          </p>
        </>
      )}
      <form action={signOut}>
        <button>{vi.signOut}</button>
      </form>
    </div>
  );
}
