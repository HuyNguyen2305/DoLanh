'use client';

import { useActionState } from 'react';
import { vi } from '@/messages/vi';
import { verifySeller } from './actions';

export function VerifyForm() {
  const [error, action, pending] = useActionState(verifySeller, null);
  return (
    <form action={action}>
      {error && (
        <p role="alert" className="status-down">
          {error}
        </p>
      )}
      <button disabled={pending}>{pending ? vi.verify.checking : vi.verify.start}</button>
    </form>
  );
}
