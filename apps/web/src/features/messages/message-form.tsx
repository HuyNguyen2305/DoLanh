'use client';

import { useState, useTransition } from 'react';
import { vi } from '@/messages/vi';
import styles from './messages.module.css';

/** send returns what went wrong. The text stays in the field until it was really sent. */
export function MessageForm({
  send,
  autoFocus,
}: {
  send: (body: string) => Promise<string | undefined>;
  autoFocus?: boolean;
}) {
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();
  return (
    <form
      className={styles.form}
      onSubmit={(event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const body = new FormData(form).get('body');
        startTransition(async () => {
          const problem = await send(typeof body === 'string' ? body : '');
          setError(problem);
          if (!problem) form.reset();
        });
      }}
    >
      <p>{vi.chat.safety}</p>
      <label htmlFor="body">{vi.chat.message}</label>
      <textarea
        id="body"
        name="body"
        rows={3}
        maxLength={1000}
        required
        autoFocus={autoFocus}
        readOnly={pending}
        aria-invalid={!!error}
      />
      {error && (
        <p role="alert" className="status-down">
          {error}
        </p>
      )}
      <button disabled={pending}>{pending ? vi.sell.sending : vi.chat.send}</button>
    </form>
  );
}
