import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { BlockForm } from '@/features/accounts/block-form';
import { getBlocks } from '@/features/accounts/blocks';
import { AcceptForm, StepForm } from '@/features/handovers/forms';
import styles from '@/features/handovers/handovers.module.css';
import { getHolds, isOpen, isPublic, type Hold } from '@/features/handovers/holds';
import panel from '@/features/selling/selling.module.css';
import { formatDateTime, formatDong, localPhone } from '@/lib/format';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.hold.title };

export default async function HoldsPage() {
  const user = await getUser();
  if (!user?.displayName) redirect(signInPath('/dat-giu'));
  const [holds, blocks] = await Promise.all([getHolds(), getBlocks()]);
  const blocked = new Set(blocks.map((person) => person.id));
  const open = holds.filter(isOpen);
  const past = holds.filter((hold) => !isOpen(hold));
  return (
    <div className="form-page page">
      <h1>{vi.hold.title}</h1>
      {holds.length === 0 && (
        <>
          <p>{vi.hold.empty}</p>
          <Link href="/" className="button">
            {vi.nav.browse}
          </Link>
        </>
      )}
      <ul className={styles.list}>
        {open.map((hold) => (
          <li key={hold.id} className={panel.panel}>
            <h2>
              {isPublic(hold) ? (
                <Link href={`/do/${hold.listingId}`}>{hold.itemName}</Link>
              ) : (
                hold.itemName
              )}
            </h2>
            <p>
              {formatDong(hold.price)}. {vi.hold.with[hold.role](hold.otherName)}.
            </p>
            <p>{vi.hold.pickup(formatDateTime(hold.pickupAt))}</p>
            {hold.role === 'buyer' && isPublic(hold) && (
              <p>
                <Link href={`/tin-nhan/ve/${hold.listingId}`}>{vi.chat.start}</Link>
              </p>
            )}
            {hold.status === 'accepted' ? <Accepted hold={hold} /> : <Requested hold={hold} />}
            <Trouble hold={hold} blocked={blocked.has(hold.otherId)} />
          </li>
        ))}
      </ul>
      {past.length > 0 && (
        <section>
          <h2>{vi.hold.past}</h2>
          <ul className={styles.list}>
            {past.map((hold) => (
              <li key={hold.id} className={styles.past}>
                <strong>{hold.itemName}</strong>
                <p>
                  {vi.hold.status[hold.status]}. {vi.hold.with[hold.role](hold.otherName)}.
                </p>
                {hold.status === 'completed' && hold.role === 'buyer' && (
                  <Link href="/do-cua-toi">{vi.hold.nowYours}</Link>
                )}
                <Trouble hold={hold} blocked={blocked.has(hold.otherId)} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function Trouble({ hold, blocked }: { hold: Hold; blocked: boolean }) {
  return (
    <div className="trouble">
      <Link href={`/bao-cao/dat-giu/${hold.id}`}>{vi.report.links.hold}</Link>
      <BlockForm id={hold.otherId} name={hold.otherName} blocked={blocked} />
    </div>
  );
}

function Requested({ hold }: { hold: Hold }) {
  if (hold.role === 'buyer') {
    return (
      <>
        <p>{hold.available ? vi.hold.waiting : vi.hold.unavailable}</p>
        <StepForm id={hold.id} step="cancel" label={vi.hold.takeBack} />
      </>
    );
  }
  return (
    <>
      {hold.available ? <AcceptForm id={hold.id} /> : <p>{vi.hold.alreadyHeld}</p>}
      <StepForm id={hold.id} step="decline" label={vi.hold.decline} />
    </>
  );
}

function Accepted({ hold }: { hold: Hold }) {
  return (
    <>
      <dl className={styles.contact}>
        <dt>{vi.hold.address}</dt>
        <dd>{hold.address}</dd>
        <dt>{vi.hold.phoneOf(hold.otherName)}</dt>
        <dd>
          <a href={`tel:${hold.otherPhone}`}>{localPhone(hold.otherPhone ?? '')}</a>
        </dd>
      </dl>
      {hold.role === 'buyer' && (
        <>
          <h3>{vi.files.papers}</h3>
          {hold.papers ? (
            <>
              <p>{vi.hold.papersNote}</p>
              <ul className={styles.papers}>
                {hold.papers.map((paper) => (
                  <li key={paper.id}>
                    {vi.files.kinds[paper.kind]}:{' '}
                    <a href={`/dat-giu/${hold.id}/giay-to/${paper.id}`} target="_blank">
                      {paper.name}
                    </a>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p>{vi.hold.noPapers}</p>
          )}
        </>
      )}
      {hold.otherConfirmed && <p className="status-ok">{vi.hold.otherConfirmed(hold.otherName)}</p>}
      {hold.iConfirmed ? (
        <p>{vi.hold.iConfirmed(hold.otherName)}</p>
      ) : (
        <>
          {!hold.otherConfirmed && <p>{vi.hold.until(formatDateTime(hold.expiresAt))}</p>}
          <StepForm
            id={hold.id}
            step="confirm"
            label={vi.hold.confirm[hold.role]}
            warning={vi.hold.confirmWarning[hold.role]}
          />
        </>
      )}
      {hold.otherConfirmed ? (
        <p>{vi.hold.disagree}</p>
      ) : (
        <StepForm
          id={hold.id}
          step="cancel"
          label={vi.hold.cancel}
          warning={vi.hold.cancelWarning}
        />
      )}
    </>
  );
}
