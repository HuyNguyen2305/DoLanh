import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { findListings, parseFilters } from '@/features/listings/listings';
import { Photo } from '@/features/listings/photo';
import { RestoreForm } from '@/features/moderation/forms';
import styles from '@/features/moderation/moderation.module.css';
import { getReports, getSuspended } from '@/features/moderation/reports';
import { formatDateTime, formatDong, localPhone } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.admin.title };

export default async function AdminPage() {
  const user = await getUser();
  if (!user) redirect(signInPath('/quan-tri'));
  if (user.role !== 'admin') notFound();
  const [reports, { listings }, suspended] = await Promise.all([
    getReports(),
    findListings(parseFilters({})), // The first page, newest first.
    getSuspended(),
  ]);
  return (
    <div className={`form-page page ${styles.case}`}>
      <h1>{vi.admin.title}</h1>

      <section>
        <h2>{vi.report.list}</h2>
        {reports[0] ? (
          <>
            <p>{vi.admin.waiting(reports.length, formatDateTime(reports[0].createdAt))}</p>
            <Link href="/quan-tri/bao-cao" className="button">
              {vi.admin.open}
            </Link>
          </>
        ) : (
          <p>{vi.report.none}</p>
        )}
      </section>

      <section>
        <h2>{vi.admin.newest}</h2>
        {listings.length > 0 ? (
          <>
            <p>{vi.admin.newestHint}</p>
            <ul className={styles.list}>
              {listings.map((listing) => (
                <li key={listing.id} className={styles.listing}>
                  <Photo category={listing.category} src={listing.photos[0]} />
                  <div>
                    <Link href={`/do/${listing.id}`}>
                      <strong>{listing.title}</strong>
                    </Link>
                    <p>
                      {formatDong(listing.price)}. {vi.listing.seller(listing.sellerName)}.
                    </p>
                    <small>
                      {listing.publishedAt && `${formatDateTime(listing.publishedAt)}. `}
                      {listing.ward}
                    </small>
                  </div>
                </li>
              ))}
            </ul>
            <p>
              <Link href="/">{vi.admin.all}</Link>
            </p>
          </>
        ) : (
          <p>{vi.admin.none}</p>
        )}
      </section>

      {suspended.length > 0 && (
        <section>
          <h2>{vi.report.suspended}</h2>
          <ul className={styles.list}>
            {suspended.map((person) => (
              <li key={person.id}>
                <strong>{person.name}</strong>, {localPhone(person.phone)}
                <p>{person.suspension}</p>
                <RestoreForm id={person.id} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
