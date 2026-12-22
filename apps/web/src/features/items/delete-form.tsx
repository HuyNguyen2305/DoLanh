'use client';

import { useActionState } from 'react';
import { vi } from '@/messages/vi';
import { deleteItem } from './actions';
import styles from './items.module.css';

/** Opens first, so one wrong tap deletes nothing. */
export function DeleteForm({ id }: { id: string }) {
  const [error, remove, pending] = useActionState(deleteItem.bind(null, id), null);
  return (
    <details className={styles.delete}>
      <summary>{vi.items.delete}</summary>
      <form action={remove}>
        <p>{vi.items.deleteWarning}</p>
        {error && (
          <p role="alert" className="status-down">
            {error}
          </p>
        )}
        <button disabled={pending}>{vi.items.deleteConfirm}</button>
      </form>
    </details>
  );
}
