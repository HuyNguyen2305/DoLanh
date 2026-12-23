'use client';

import { ArrowLeft, Maximize2, MessageCircle, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useFresh } from '@/components/use-fresh';
import { vi } from '@/messages/vi';
import { startConversation } from './actions';
import { Chat, type Found } from './chat';
import { MessageForm } from './message-form';
import type { Conversation } from './messages';
import styles from './messages.module.css';
import { Preview } from './preview';

/** The list, one conversation, or the one the user has or starts as buyer of a listing. */
type View = 'list' | { id: string } | { listingId: string };

const boxId = 'cua-so-tin-nhan';

/**
 * A bubble on every page that opens a window with the user's conversations. It lives outside the
 * pages, so it stays open while people move around. Guests only see it on an item's page.
 */
export function ChatWindow({ signedIn }: { signedIn: boolean }) {
  const path = usePathname();
  const query = useSearchParams();
  const router = useRouter();
  const [asked, setView] = useState<View>();
  const [opened, setOpened] = useState<string>();
  const moveFocus = useRef(false);

  // ?nhan=1 on an item's page opens the window there, also after signing in and from other pages.
  const listingId = /^\/do\/([^/]+)$/.exec(path)?.[1];
  const toOpen = signedIn && query.get('nhan') === '1' ? listingId : undefined;
  if (toOpen !== opened) {
    setOpened(toOpen);
    if (toOpen) setView({ listingId: toOpen });
  }

  const hidden = path.startsWith('/tin-nhan'); // These pages already show the chats.
  const open = !!asked && !hidden;
  const list = useFresh<Conversation[]>(
    signedIn ? '/tin-nhan/cua-so' : undefined,
    open ? 5 : undefined,
  );

  // The button that was pressed is gone. Keyboard users go on in the window, or at the bubble.
  useEffect(() => {
    if (moveFocus.current && document.activeElement === document.body) {
      document.getElementById(boxId)?.focus({ preventScroll: true });
    }
    moveFocus.current = false;
  }, [asked]);

  if (hidden || (!signedIn && !listingId)) return null;

  const show = (next?: View) => {
    moveFocus.current = true;
    setView(next);
  };
  const withChat = (chat: boolean) => {
    const next = new URLSearchParams(query);
    if (chat) next.set('nhan', '1');
    else next.delete('nhan');
    return next.size > 0 ? `${path}?${next}` : path;
  };
  const chats = list.data;
  const chat =
    asked && asked !== 'list'
      ? chats?.find((c) =>
          'id' in asked ? c.id === asked.id : c.listingId === asked.listingId && c.role === 'buyer',
        )
      : undefined;
  // A new chat is only for the item on screen, or it would go to the seller of an earlier one.
  // Sellers have nobody to write to about their own item, only people who asked.
  const canStart =
    !!chats && !!listingId && !chats.some((c) => c.listingId === listingId && c.role === 'seller');
  const view =
    asked && asked !== 'list' && !chat && chats
      ? 'listingId' in asked && asked.listingId === listingId && canStart
        ? asked
        : 'list'
      : asked;

  if (!view) {
    const unread = chats?.filter((c) => c.unread).length ?? 0;
    const count = unread > 0 && <b aria-hidden>{unread > 9 ? '9+' : unread}</b>;
    return listingId ? (
      <Link
        id={boxId}
        href={withChat(true)}
        // Only guests go there, to sign in first. A late change of address would open it twice.
        onNavigate={(event) => {
          if (!signedIn) return;
          event.preventDefault();
          show({ listingId });
        }}
        className={styles.bubble}
        scroll={false}
        prefetch={false}
      >
        <MessageCircle aria-hidden size={22} />
        <span>{vi.chat.start}</span>
        {count}
      </Link>
    ) : (
      <button
        id={boxId}
        type="button"
        className={`${styles.bubble} ${styles.round}`}
        aria-label={vi.chat.open(unread)}
        onClick={() => show('list')}
      >
        <MessageCircle aria-hidden size={22} />
        {count}
      </button>
    );
  }

  const starting = view !== 'list' && 'listingId' in view && !!chats && !chat;
  return (
    <aside id={boxId} tabIndex={-1} className={styles.window} aria-label={vi.chat.title}>
      <header>
        {view !== 'list' && (
          <button
            type="button"
            onClick={() => show('list')}
            aria-label={vi.chat.all}
            title={vi.chat.all}
          >
            <ArrowLeft aria-hidden size={22} />
          </button>
        )}
        <h2>{chat ? chat.otherName : starting ? vi.chat.start : vi.chat.title}</h2>
        {chat && (
          <Link
            href={`/tin-nhan/${chat.id}`}
            onClick={() => setView(undefined)}
            aria-label={vi.chat.full}
            title={vi.chat.full}
          >
            <Maximize2 aria-hidden size={18} />
          </Link>
        )}
        <button
          type="button"
          onClick={() => {
            show(undefined);
            if (query.has('nhan')) router.replace(withChat(false), { scroll: false });
          }}
          aria-label={vi.chat.close}
          title={vi.chat.close}
        >
          <X aria-hidden size={22} />
        </button>
      </header>
      <div className={styles.windowBody} key={chat?.id ?? (view === 'list' ? 'list' : 'new')}>
        {!chats && <Waiting failed={list.failed} />}
        {chat && <OpenChat id={chat.id} itemName={chat.itemName} role={chat.role} />}
        {starting && (
          <MessageForm
            key={view.listingId}
            send={startConversation.bind(null, view.listingId)}
            autoFocus
          />
        )}
        {view === 'list' && chats && (
          <>
            {canStart && !chats.some((c) => c.listingId === listingId) && (
              <button type="button" onClick={() => show({ listingId })}>
                {vi.chat.start}
              </button>
            )}
            {chats.length === 0 && <p>{vi.chat.empty}</p>}
            {chats.length > 0 && (
              <ul className={styles.list}>
                {chats.map((c) => (
                  <li key={c.id} className={c.unread ? styles.unread : undefined}>
                    <button type="button" onClick={() => show({ id: c.id })}>
                      <Preview of={c} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
    </aside>
  );
}

function OpenChat({ id, itemName, role }: Pick<Conversation, 'id' | 'itemName' | 'role'>) {
  const { data, failed } = useFresh<Found>(`/tin-nhan/cua-so/${id}`, 5);
  return (
    <>
      <p className={styles.about}>{vi.chat.about[role](itemName)}</p>
      {data ? <Chat found={data} /> : <Waiting failed={failed} />}
    </>
  );
}

const Waiting = ({ failed }: { failed?: boolean }) => (
  <p role={failed ? 'alert' : 'status'}>{failed ? vi.systemDown : vi.chat.loading}</p>
);
