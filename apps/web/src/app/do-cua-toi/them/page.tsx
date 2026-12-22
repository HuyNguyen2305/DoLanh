import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ItemForm } from '@/features/items/item-form';
import { todayInVietnam } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.items.add };

export default async function NewItemPage() {
  const user = await getUser();
  if (!user?.displayName) redirect(signInPath('/do-cua-toi/them'));
  return (
    <div className="form-page page">
      <nav className="breadcrumb" aria-label={vi.listing.path}>
        <Link href="/do-cua-toi">{vi.items.title}</Link>
      </nav>
      <h1>{vi.items.add}</h1>
      <p>{vi.items.receipt}</p>
      <ItemForm today={todayInVietnam()} />
    </div>
  );
}
