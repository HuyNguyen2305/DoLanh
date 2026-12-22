import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { DeleteForm } from '@/features/items/delete-form';
import { PaperSection, PhotoSection } from '@/features/items/file-sections';
import { ItemForm } from '@/features/items/item-form';
import { getItem } from '@/features/items/items';
import { todayInVietnam } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.items.edit };

export default async function EditItemPage({ params }: PageProps<'/do-cua-toi/[id]'>) {
  const { id } = await params;
  const user = await getUser();
  if (!user?.displayName) redirect(signInPath(`/do-cua-toi/${id}`));
  const item = await getItem(id);
  if (!item) notFound();
  return (
    <div className="form-page page">
      <nav className="breadcrumb" aria-label={vi.listing.path}>
        <Link href="/do-cua-toi">{vi.items.title}</Link>
      </nav>
      <h1>{item.name}</h1>
      {item.files.length === 0 && <p>{vi.files.next}</p>}
      <PhotoSection item={item} />
      <PaperSection item={item} />
      <ItemForm item={item} today={todayInVietnam()} />
      <DeleteForm id={item.id} />
    </div>
  );
}
