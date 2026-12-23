'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { newsChanged } from '@/components/use-fresh';
import { markConversationRead } from './actions';

/** Scrolls to the newest message and marks what is on screen as seen. */
export function Live({ id, last }: { id: string; last: string }) {
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
    void markConversationRead(id, last).then(newsChanged);
  }, [id, last]);

  return <div ref={end} />;
}

/** Keeps the chat's own page up to date, and at its end. */
export function KeepFresh() {
  const router = useRouter();

  // shortcut: asks every 5 seconds, use Server-Sent Events once many people chat at the same time.
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) router.refresh();
    }, 5000);
    return () => clearInterval(timer);
  }, [router]);

  // On a reload the browser would go back to the old place, sometimes after the scroll in Live.
  useEffect(() => {
    history.scrollRestoration = 'manual';
    return () => {
      history.scrollRestoration = 'auto';
    };
  }, []);

  return null;
}
