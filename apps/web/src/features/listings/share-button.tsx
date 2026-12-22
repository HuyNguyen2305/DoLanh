'use client';

import { Share2 } from 'lucide-react';
import { useState } from 'react';
import { vi } from '@/messages/vi';

export function ShareButton({ title }: { title: string }) {
  const [message, setMessage] = useState('');

  async function share() {
    const url = location.origin + location.pathname;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return; // The person changed their mind.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage(vi.listing.linkCopied);
    } catch {
      setMessage(url); // Copying is blocked, so show the link to copy by hand.
    }
  }

  return (
    <>
      <button type="button" className="button-plain" onClick={share}>
        <Share2 aria-hidden size={20} />
        {vi.listing.share}
      </button>
      <span role="status">{message}</span>
    </>
  );
}
