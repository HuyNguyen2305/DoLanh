import Link from 'next/link';
import { connection } from 'next/server';
import { signOut } from '@/features/accounts/actions';
import { isApiHealthy } from '@/lib/api';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export default async function HomePage() {
  await connection(); // Check on every visit, never once at build time.
  const healthy = await isApiHealthy();
  const user = healthy ? await getUser() : null;

  return (
    <main>
      <h1>{vi.name}</h1>
      <p>{vi.description}</p>
      <p>{vi.comingSoon}</p>
      {!healthy && <p className="status-down">{vi.systemDown}</p>}
      {healthy && !user && <Link href="/dang-nhap">{vi.signIn.title}</Link>}
      {user && (
        <>
          <p>{vi.hello(user.displayName ?? user.phone)}</p>
          {user.verified ? (
            <p className="status-ok">{vi.verify.badge}</p>
          ) : (
            <Link href="/xac-minh">{vi.verify.link}</Link>
          )}
          <form action={signOut}>
            <button>{vi.signOut}</button>
          </form>
        </>
      )}
    </main>
  );
}
