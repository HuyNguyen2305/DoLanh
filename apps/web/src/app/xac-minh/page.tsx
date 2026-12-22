import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { VerifyForm } from '@/features/accounts/verify-form';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.verify.title };

export default async function VerifyPage() {
  const user = await getUser();
  if (!user?.displayName) redirect(signInPath('/xac-minh'));

  return (
    <div className="narrow page">
      <h1>{vi.verify.title}</h1>
      {user.verified ? (
        <p className="status-ok">{vi.verify.done}</p>
      ) : (
        <>
          <p>{vi.verify.why}</p>
          <p>{vi.verify.stored}</p>
          <p>{vi.verify.trial}</p>
          <VerifyForm />
        </>
      )}
      <Link href={user.verified ? '/do-cua-toi' : '/'}>
        {user.verified ? vi.items.title : vi.backHome}
      </Link>
    </div>
  );
}
