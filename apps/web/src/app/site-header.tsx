import { Suspense } from 'react';
import { HeaderSearch } from '@/components/header-search';
import { Logo } from '@/components/logo';
import { SiteNav } from '@/components/site-nav';
import { getSavedIds } from '@/features/listings/saved';
import { getViewer } from '@/lib/session';
import { vi } from '@/messages/vi';

export async function SiteHeader() {
  const savedCount = (await getSavedIds()).length;
  return (
    <>
      <a href="#noi-dung" className="skip-link">
        {vi.nav.skip}
      </a>
      {/* Remove at launch, together with robots in layout.tsx. */}
      <p className="sample-strip">{vi.trial}</p>
      <header className="site-header">
        <div className="wrap">
          <Logo />
          {/* Not in a Suspense: its stand-in would be swapped out while someone types in it. */}
          <HeaderSearch />
          {/* The rest of the page must not wait for the account. */}
          <Suspense fallback={<SiteNav savedCount={savedCount} />}>
            <AccountNav savedCount={savedCount} />
          </Suspense>
        </div>
      </header>
    </>
  );
}

async function AccountNav({ savedCount }: { savedCount: number }) {
  const viewer = await getViewer();
  // When the API is down we do not know who this is, so offer the account page, which explains it.
  const userName = viewer === undefined ? vi.nav.account : (viewer?.displayName ?? viewer?.phone);
  return <SiteNav userName={userName} savedCount={savedCount} />;
}
