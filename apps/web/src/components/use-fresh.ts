'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const newsEvent = 'news';

/** Call after the user read or wrote something, so that counts and open chats ask again. */
export const newsChanged = () => window.dispatchEvent(new Event(newsEvent));

/**
 * Reads JSON from this site. The header and the chat window stay in place while people move
 * around, so it asks again on every page, when the tab is shown again, after newsChanged, and
 * every few seconds if asked to. A failure keeps the last answer.
 */
export function useFresh<T>(url: string | undefined, seconds?: number) {
  const path = usePathname();
  const [state, setState] = useState<{ url?: string; data?: T; failed?: boolean }>({});

  useEffect(() => {
    if (!url) return;
    let latest: AbortController | undefined;
    let waiting = false;
    const ask = async () => {
      if (document.hidden) return;
      latest?.abort(); // An older answer must not replace a newer one.
      const { signal } = (latest = new AbortController());
      waiting = true;
      try {
        const response = await fetch(url, { signal });
        if (!response.ok) throw new Error(`${url} returned ${response.status}`);
        const data = (await response.json()) as T;
        setState({ url, data });
      } catch {
        if (signal.aborted) return;
        setState((old) => ({ url, data: old.url === url ? old.data : undefined, failed: true }));
      }
      if (!signal.aborted) waiting = false;
    };
    void ask();
    // The timer lets a slow answer arrive instead of asking again.
    const timer = seconds ? setInterval(() => !waiting && void ask(), seconds * 1000) : undefined;
    document.addEventListener('visibilitychange', ask);
    window.addEventListener(newsEvent, ask);
    return () => {
      latest?.abort();
      clearInterval(timer);
      document.removeEventListener('visibilitychange', ask);
      window.removeEventListener(newsEvent, ask);
    };
  }, [path, url, seconds]);

  // An answer about something else is no answer.
  return url && state.url === url ? state : {};
}
