import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getItem } from '@/features/items/items';
import { SellForm } from '@/features/selling/sell-form';
import { getOwnListings } from '@/features/selling/selling';
import { todayInVietnam } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.sell.title };

const inDays = (days: number) => todayInVietnam(new Date(Date.now() + days * 24 * 60 * 60 * 1000));

export default async function SellItemPage({ params }: PageProps<'/do-cua-toi/[id]/ban'>) {
  const { id } = await params;
  const user = await getUser();
  if (!user?.displayName) redirect(signInPath(`/do-cua-toi/${id}/ban`));
  if (user.suspension) redirect('/tai-khoan');
  if (!user.verified) redirect('/xac-minh');
  const [item, listings] = await Promise.all([getItem(id), getOwnListings()]);
  if (!item) notFound();
  // Its page has the status, and says what is missing.
  if (item.listed || !item.files.some((file) => file.kind === 'photo')) {
    redirect(`/do-cua-toi/${id}`);
  }
  return (
    <div className="form-page page">
      <nav className="breadcrumb" aria-label={vi.listing.path}>
        <Link href="/do-cua-toi">{vi.items.title}</Link>
        <Link href={`/do-cua-toi/${id}`}>{item.name}</Link>
      </nav>
      <h1>{vi.sell.title}</h1>
      <p>{vi.sell.intro}</p>
      <SellForm itemId={id} last={listings.get(id)} firstDay={inDays(1)} lastDay={inDays(90)} />
    </div>
  );
}
