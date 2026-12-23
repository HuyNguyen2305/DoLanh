import { Maximize2, MessageCircle, X } from 'lucide-react';
import Link from 'next/link';
import { vi } from '@/messages/vi';
import { startConversation } from './actions';
import { Chat } from './chat';
import { MessageForm } from './message-form';
import { getConversation, getConversations } from './messages';
import styles from './messages.module.css';

/** Floats over an item's page and opens the window. */
export function ChatBubble({ href }: { href: string }) {
  return (
    <Link href={href} className={styles.bubble} scroll={false} prefetch={false}>
      <MessageCircle aria-hidden size={22} />
      <span>{vi.chat.start}</span>
    </Link>
  );
}

/** The signed-in buyer's conversation about a listing, or the form that starts one. */
export async function ChatWindow({
  listingId,
  sellerName,
  closeHref,
}: {
  listingId: string;
  sellerName: string;
  closeHref: string;
}) {
  // The item's page must work even when this does not.
  const chat = await findChat(listingId).catch((error: unknown) => {
    console.error('Opening a chat failed', error);
    return 'down' as const;
  });
  const found = chat === 'down' ? undefined : chat;
  return (
    <aside className={styles.window} aria-label={vi.chat.start}>
      <header>
        <h2>{sellerName}</h2>
        {found && (
          <Link
            href={`/tin-nhan/${found.conversation.id}`}
            aria-label={vi.chat.full}
            title={vi.chat.full}
          >
            <Maximize2 aria-hidden size={18} />
          </Link>
        )}
        <Link
          href={closeHref}
          replace
          scroll={false}
          aria-label={vi.chat.close}
          title={vi.chat.close}
        >
          <X aria-hidden size={22} />
        </Link>
      </header>
      <div className={styles.windowBody}>
        {chat === 'down' && <p role="alert">{vi.systemDown}</p>}
        {!chat && <MessageForm send={startConversation.bind(null, listingId)} autoFocus />}
        {found && <Chat found={found} />}
      </div>
    </aside>
  );
}

async function findChat(listingId: string) {
  const mine = (await getConversations()).find(
    (c) => c.listingId === listingId && c.role === 'buyer',
  );
  return mine && getConversation(mine.id);
}
