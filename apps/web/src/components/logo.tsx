import Link from 'next/link';
import { vi } from '@/messages/vi';

/** The same mark as app/icon.svg. */
export function Logo() {
  return (
    <Link href="/" className="logo">
      <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden>
        <rect width="32" height="32" rx="7" className="logo-ground" />
        <g className="logo-letter" fill="none" strokeWidth="3.5" strokeLinejoin="round">
          <path d="M11 7h5.5a9 9 0 0 1 0 18H11z" />
          <path d="M7 16h9" strokeLinecap="round" />
        </g>
      </svg>
      {vi.name}
    </Link>
  );
}
