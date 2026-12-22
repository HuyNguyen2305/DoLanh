'use client';

import { useActionState, useState } from 'react';
import { vi } from '@/messages/vi';
import { deleteFile } from './actions';
import styles from './items.module.css';

/** Asks once more before it deletes. Moving away cancels. */
export function DeleteFile({ itemId, id, name }: { itemId: string; id: string; name: string }) {
  const [sure, setSure] = useState(false);
  const [error, remove, pending] = useActionState(deleteFile.bind(null, itemId, id), undefined);
  return (
    <form action={remove} className={styles.deleteFile}>
      <button
        type={sure ? 'submit' : 'button'}
        // Two buttons, or the first press would already send the form.
        key={String(sure)}
        autoFocus={sure}
        disabled={pending}
        aria-label={`${sure ? vi.files.deleteSure : vi.files.delete} ${name}`}
        onClick={sure ? undefined : () => setSure(true)}
        onBlur={() => setSure(false)}
      >
        {sure ? vi.files.deleteSure : vi.files.delete}
      </button>
      {error && (
        <p role="alert" className="status-down">
          {error}
        </p>
      )}
    </form>
  );
}
