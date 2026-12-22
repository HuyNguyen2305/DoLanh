import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { AdminNav } from '@/features/moderation/admin-nav';
import { RestoreForm } from '@/features/moderation/forms';
import styles from '@/features/moderation/moderation.module.css';
import { getReports, getSuspended } from '@/features/moderation/reports';
import { formatDateTime, localPhone } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.report.list };

export default async function ReportsPage() {
  const user = await getUser();
  if (!user) redirect(signInPath('/quan-tri/bao-cao'));
  if (user.role !== 'admin') notFound();
  const [reports, suspended] = await Promise.all([getReports(), getSuspended()]);
  return (
    <div className={`form-page page ${styles.case}`}>
      <AdminNav here="/quan-tri/bao-cao" />
      <h1>{vi.report.list}</h1>
      <p>{reports.length > 0 ? vi.report.listIntro : vi.report.none}</p>
      {reports.length > 0 && (
        <ul className={styles.list}>
          {reports.map((r) => (
            <li key={r.id}>
              {/* Opening a conversation is logged, so it must not happen before the click. */}
              <Link href={`/quan-tri/bao-cao/${r.id}`} prefetch={false}>
                <strong>{r.itemName}</strong>
              </Link>
              <p>
                {vi.report.kinds[r.about]}. {vi.report.reasons[r.reason]}.{' '}
                {vi.report.aboutWhom(r.subjectName)}.
              </p>
              <small>
                {formatDateTime(r.createdAt)}
                {r.reports > 1 && `. ${vi.report.count(r.reports)}`}
              </small>
            </li>
          ))}
        </ul>
      )}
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
