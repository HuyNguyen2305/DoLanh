'use client';

import { Search } from 'lucide-react';
import Form from 'next/form';
import { useSearchParams } from 'next/navigation';
import { vi } from '@/messages/vi';

export function HeaderSearch() {
  const query = useSearchParams().get('q') ?? '';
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
