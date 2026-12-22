'use client';

import { useActionState } from 'react';
import { vi } from '@/messages/vi';
import { reviewListing } from './actions';
import styles from './selling.module.css';

export function ReviewForm({ id }: { id: string }) {
  const [error, review, pending] = useActionState(reviewListing.bind(null, id), undefined);
  return (
    <form action={review} className={styles.review}>
      <label htmlFor={`note-${id}`}>{vi.review.note}</label>
      <textarea id={`note-${id}`} name="note" rows={2} maxLength={500} />
      {error && (
        <p role="alert" className="status-down">
          {error}
        </p>
      )}
      <div>
        <button name="decision" value="approve" disabled={pending}>
          {vi.review.approve}
        </button>
        <button name="decision" value="reject" className="button-plain" disabled={pending}>
          {vi.review.reject}
        </button>
      </div>
    </form>
  );
}
