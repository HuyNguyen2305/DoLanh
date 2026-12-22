'use client';

import { useActionState } from 'react';
import { vi } from '@/messages/vi';
import { withdrawListing } from './actions';

export function WithdrawForm({ id }: { id: string }) {
  const [error, withdraw, pending] = useActionState(withdrawListing.bind(null, id), undefined);
  return (
    <form action={withdraw}>
      {error && (
        <p role="alert" className="status-down">
          {error}
        </p>
      )}
      <button className="button-plain" disabled={pending}>
        {vi.sell.withdraw}
      </button>
    </form>
  );
}
