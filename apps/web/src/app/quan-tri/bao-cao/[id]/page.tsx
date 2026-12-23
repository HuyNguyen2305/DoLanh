import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { Facts, Gallery } from '@/features/listings/facts';
import { toListing } from '@/features/listings/listings';
import listingStyles from '@/features/listings/listings.module.css';
import chatStyles from '@/features/messages/messages.module.css';
import { DecisionForm } from '@/features/moderation/forms';
import styles from '@/features/moderation/moderation.module.css';
import { actionsFor, getCase } from '@/features/moderation/reports';
import { statusOf } from '@/features/selling/selling';
import { formatDateTime, formatDong, localPhone } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.report.list };

export default async function CasePage({ params }: PageProps<'/quan-tri/bao-cao/[id]'>) {
  const { id } = await params;
  const user = await getUser();
  if (!user) redirect(signInPath(`/quan-tri/bao-cao/${id}`));
  if (user.role !== 'admin') notFound();
  const found = await getCase(id);
  if (!found) redirect('/quan-tri/bao-cao');
  const { about, complaints, people, listing, hold, messages } = found;
  const nameOf = (person: string) => people.find((p) => p.id === person)?.name ?? '';
  // Two people can use the same name. Someone who reports a listing may not want to buy it.
  const roleOf = (person: string) => {
    if (found.sellerId === person) return vi.report.role.seller;
    if (about === 'listing') return vi.report.role.reporter;
    return found.sellerId && vi.report.role.buyer;
  };
  return (
    <div className={`form-page page ${styles.case}`}>
      <nav className="breadcrumb" aria-label={vi.listing.path}>
        <Link href="/quan-tri">{vi.admin.title}</Link>
        <Link href="/quan-tri/bao-cao">{vi.report.list}</Link>
      </nav>
      <h1>{found.itemName}</h1>
      <p>{vi.report.kinds[about]}</p>

      <section>
        <h2>{vi.report.complaints}</h2>
        <ul className={styles.list}>
          {complaints.map((c) => (
            <li key={c.reporterId}>
              <strong>{vi.report.reasons[c.reason]}</strong>
              {c.note && <p>{c.note}</p>}
              <small>
                {vi.report.from(nameOf(c.reporterId), nameOf(c.subjectId))},{' '}
                {formatDateTime(c.createdAt)}
              </small>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>{vi.report.people}</h2>
        <ul className={styles.list}>
          {people.map((p) => (
            <li key={p.id}>
              <strong>{p.name}</strong>
              {roleOf(p.id) && `, ${roleOf(p.id)}`}
              <p>
                <a href={`tel:${p.phone}`}>{localPhone(p.phone)}</a>
              </p>
              <small>{vi.report.total(p.reports)}</small>
              {p.suspension && (
                <p className="status-down">{vi.report.alreadySuspended(p.suspension)}</p>
              )}
            </li>
          ))}
        </ul>
      </section>

      {hold && (
        <section>
          <h2>{vi.report.kinds.hold}</h2>
          <p>
            {vi.hold.status[hold.status]}. {vi.hold.pickup(formatDateTime(hold.pickupAt))}.{' '}
            {formatDong(hold.price)}.
          </p>
          <p>{vi.report.sellerSays[`${hold.sellerConfirmed}`]}</p>
          <p>{vi.report.buyerSays[`${hold.buyerConfirmed}`]}</p>
        </section>
      )}

      {messages && (
        <section>
          <h2>{vi.chat.title}</h2>
          <p>{vi.report.logged}</p>
          <ol className={chatStyles.chat}>
            {messages.map((m, i) => (
              <li key={i} className={m.bySeller ? chatStyles.mine : undefined}>
                <p>{m.body}</p>
                <small>
                  {vi.report.role[m.bySeller ? 'seller' : 'buyer']}, {formatDateTime(m.sentAt)}
                </small>
              </li>
            ))}
          </ol>
        </section>
      )}

      <section>
        <h2>{vi.report.listing}</h2>
        {listing ? (
          <>
            <p>
              {vi.sell.status[statusOf(listing)]}. {formatDong(listing.price)}. {listing.ward}.{' '}
              {vi.listing.seller(listing.sellerName)}.
            </p>
            <Gallery listing={toListing(listing)} />
            <div className={listingStyles.record}>
              <Facts listing={toListing(listing)} />
            </div>
          </>
        ) : (
          <p>{vi.report.noListing}</p>
        )}
      </section>

      <section>
        <h2>{vi.report.decision}</h2>
        <DecisionForm
          id={id}
          actions={actionsFor(found)}
          people={people
            .filter((p) => !p.admin && !p.suspension)
            .map((p) => ({
              id: p.id,
              label: vi.report.suspendOne(p.name, localPhone(p.phone), roleOf(p.id)),
            }))}
        />
      </section>
    </div>
  );
}
