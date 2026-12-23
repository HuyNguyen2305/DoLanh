import { formatDateTime } from '@/lib/format';
import { vi } from '@/messages/vi';
import { sendMessage } from './actions';
import { Live } from './live';
import { MessageForm } from './message-form';
import type { getConversation } from './messages';
import styles from './messages.module.css';

export type Found = NonNullable<Awaited<ReturnType<typeof getConversation>>>;

/** What was said and the form to go on, for the chat's own page and for the window. */
export function Chat({
  found: { conversation, messages, canWrite },
  stopped = vi.chat.stopped,
}: {
  found: Found;
  /** Why the two cannot write to each other any more. */
  stopped?: string;
}) {
  const last = messages.at(-1);
  return (
    <>
      <ol className={styles.chat} aria-live="polite">
        {messages.map(({ id, mine, body, sentAt }) => (
          <li key={id} className={mine ? styles.mine : undefined}>
            <p>{body}</p>
            <small>
              {mine ? vi.chat.you : conversation.otherName}, {formatDateTime(sentAt)}
            </small>
          </li>
        ))}
      </ol>
      {canWrite ? (
        <MessageForm send={sendMessage.bind(null, conversation.id)} />
      ) : (
        <p>{conversation.listingId ? stopped : vi.chat.closed}</p>
      )}
      {last && <Live id={conversation.id} last={last.id} />}
    </>
  );
}
