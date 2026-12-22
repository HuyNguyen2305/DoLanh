'use client';

import { useActionState } from 'react';
import { vi } from '@/messages/vi';
import { setBlock } from './actions';

/** Blocks someone after a warning, or takes the block back at once. */
export function BlockForm({ id, name, blocked }: { id: string; name: string; blocked: boolean }) {
  const [error, submit, pending] = useActionState(setBlock.bind(null, id, !blocked), undefined);
  const form = (
    <form action={submit}>
      {!blocked && <p>{vi.block.warning}</p>}
      {error && (
        <p role="alert" className="status-down">
          {error}
        </p>
      )}
      <button className="button-plain" disabled={pending}>
        {blocked ? vi.block.undo(name) : vi.block.sure}
      </button>
    </form>
  );
  if (blocked) return form;
  return (
    <details className="more">
      <summary>{vi.block.start(name)}</summary>
      {form}
    </details>
  );
}
