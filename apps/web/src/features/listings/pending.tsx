'use client';

import { useLinkStatus } from 'next/link';

/**
 * Goes inside a filter link. While its page loads, globals.css dims the results and ignores
 * clicks, because the other links do not know about this choice yet and would drop it.
 */
export function Pending() {
  return <span hidden data-pending={useLinkStatus().pending} />;
}
