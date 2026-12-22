'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

export const newsReadEvent = 'news-read';

/**
 * How much news the user has not seen. The header stays in place while people move around,
 * so it asks again on every page, when the tab is shown again, and after the news was read.
 */
export function useUnread(signedIn: boolean): number {
  const path = usePathname();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!signedIn) return;
    let latest: AbortController | undefined;
    const ask = async () => {
      if (document.hidden) return;
      latest?.abort(); // An older answer must not replace a newer one.
      const { signal } = (latest = new AbortController());
      try {
        const response = await fetch('/thong-bao/so', { signal });
        if (response.ok) setUnread(((await response.json()) as { unread: number }).unread);
      } catch {
        // Offline or replaced: keep the last number.
      }
    };
    void ask();
    document.addEventListener('visibilitychange', ask);
    window.addEventListener(newsReadEvent, ask);
    return () => {
      latest?.abort();
      document.removeEventListener('visibilitychange', ask);
      window.removeEventListener(newsReadEvent, ask);
    };
  }, [path, signedIn]);

  return signedIn ? unread : 0;
}
