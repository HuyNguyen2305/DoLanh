'use client';

import { Search } from 'lucide-react';
import Form from 'next/form';
import { useSearchParams } from 'next/navigation';
import { vi } from '@/messages/vi';

export function HeaderSearch() {
  return <SearchField query={useSearchParams().get('q') ?? ''} />;
}

/** Also shown on its own while the address is not known yet. */
export function SearchField({ query = '' }: { query?: string }) {
  return (
    // The key refills the field when the address changes.
    <Form action="/" className="header-search" role="search" key={query}>
      <input
        name="q"
        type="search"
        aria-label={vi.search.label}
        placeholder={vi.search.placeholder}
        maxLength={100}
        defaultValue={query}
      />
      <button aria-label={vi.search.submit}>
        <Search aria-hidden size={20} />
      </button>
    </Form>
  );
}
