import { formatDateTime } from '@/lib/format';
import { vi } from '@/messages/vi';
import type { Conversation } from './messages';

/** What a list says about one conversation. */
export function Preview({ of: c }: { of: Conversation }) {
  return (
    <>
      <strong>{c.otherName}</strong>
      <small>{c.itemName}</small>
      <span>
        {c.unread && `${vi.news.unread} `}
        {c.lastMessage}
      </span>
      <small>{formatDateTime(c.lastAt)}</small>
    </>
  );
}
