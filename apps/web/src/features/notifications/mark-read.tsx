'use client';

import { useEffect } from 'react';
import { newsReadEvent } from '@/components/use-unread';
import { markRead } from './actions';

/** Runs in the browser, so the news counts as seen only once the page is really on screen. */
export function MarkRead({ upTo }: { upTo: string }) {
  useEffect(() => {
    void markRead(upTo).then(() => window.dispatchEvent(new Event(newsReadEvent)));
  }, [upTo]);
  return null;
}
