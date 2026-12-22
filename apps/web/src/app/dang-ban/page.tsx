import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.nav.sell };

export default async function SellPage() {
  const user = await getUser();
  if (!user?.displayName) redirect(signInPath('/dang-ban'));
  if (!user.verified) redirect('/xac-minh');
  return (
    <div className="narrow page">
      <h1>{vi.nav.sell}</h1>
      <p>{vi.sellSoon}</p>
      <Link href="/">{vi.backHome}</Link>
    </div>
  );
}
