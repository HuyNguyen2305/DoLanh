import { redirect } from 'next/navigation';

/** Old links. Writing to a seller now happens in a window on the item's page. */
export default async function AskSellerPage({ params }: PageProps<'/tin-nhan/ve/[listingId]'>) {
  redirect(`/do/${(await params).listingId}?nhan=1`);
}
