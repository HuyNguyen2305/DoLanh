import { Heart } from 'lucide-react';
import { vi } from '@/messages/vi';
import { toggleSaved } from './actions';
import styles from './listings.module.css';
import type { Listing } from './types';

export function SaveButton({
  listing,
  saved,
  label,
}: {
  listing: Listing;
  saved: boolean;
  label?: boolean;
}) {
  return (
    <form action={toggleSaved} className={label ? undefined : styles.saveCorner}>
      <input type="hidden" name="id" value={listing.id} />
      <button
        className={label ? 'button-plain' : styles.saveIcon}
        aria-pressed={saved}
        aria-label={label ? undefined : vi.listing.saveNamed(listing.title)}
      >
        <Heart aria-hidden size={20} fill={saved ? 'currentColor' : 'none'} />
        {label && (saved ? vi.listing.saved : vi.listing.save)}
      </button>
    </form>
  );
}
