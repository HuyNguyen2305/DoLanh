import Link from 'next/link';
import { Suspense } from 'react';
import { SiteNav } from '@/components/site-nav';
import { getSavedIds } from '@/features/listings/saved';
import { getViewer } from '@/lib/session';
import { vi } from '@/messages/vi';

export async function SiteHeader() {
  const savedCount = (await getSavedIds()).length;
  return (
    <header className="site-header">
      <a href="#noi-dung" className="skip-link">
        {vi.nav.skip}
      </a>
      <Link href="/" className="wordmark">
        {vi.name}
      </Link>
      {/* The rest of the page must not wait for the account. */}
      <Suspense fallback={<SiteNav savedCount={savedCount} />}>
        <AccountNav savedCount={savedCount} />
      </Suspense>
    </header>
  );
}

async function AccountNav({ savedCount }: { savedCount: number }) {
  const viewer = await getViewer();
  // When the API is down we do not know who this is, so offer the account page, which explains it.
  const userName = viewer === undefined ? vi.nav.account : (viewer?.displayName ?? viewer?.phone);
  return <SiteNav userName={userName} savedCount={savedCount} />;
}
