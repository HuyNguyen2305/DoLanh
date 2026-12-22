'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { newsReadEvent } from '@/components/use-unread';
import { markConversationRead } from './actions';

/** Keeps an open conversation up to date, and marks what is on screen as seen. */
export function Live({ id, last }: { id: string; last: string }) {
  const router = useRouter();
  const end = useRef<HTMLDivElement>(null);

  // shortcut: asks every 5 seconds, use Server-Sent Events once many people chat at the same time.
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) router.refresh();
    }, 5000);
    return () => clearInterval(timer);
  }, [router]);

  // On a reload the browser would go back to the old place, sometimes after the scroll below.
  useEffect(() => {
    history.scrollRestoration = 'manual';
    return () => {
      history.scrollRestoration = 'auto';
    };
  }, []);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
    void markConversationRead(id, last).then(() => window.dispatchEvent(new Event(newsReadEvent)));
  }, [id, last]);

  return <div ref={end} />;
}
