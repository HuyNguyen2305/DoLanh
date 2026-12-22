'use client';

import { startTransition, useActionState } from 'react';
import { Field } from '@/components/field';
import itemStyles from '@/features/items/items.module.css';
import { vi } from '@/messages/vi';
import { acceptHold, requestHold, takeStep } from './actions';
import styles from './handovers.module.css';
import type { Step } from './holds';

const Problem = ({ text }: { text?: string }) =>
  text && (
    <p role="alert" className="status-down">
      {text}
    </p>
  );

/** React empties a form after its action, which would throw away the answers on a mistake. */
const keepAnswers =
  (submit: (form: FormData) => void) => (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    startTransition(() => submit(data));
  };

export function RequestForm({
  listingId,
  firstDay,
  lastDay,
}: {
  listingId: string;
  firstDay: string;
  lastDay: string;
}) {
  const [error, submit, pending] = useActionState(requestHold.bind(null, listingId), undefined);
  return (
    <form action={submit} onSubmit={keepAnswers(submit)} className={styles.request}>
      <h2>{vi.hold.when}</h2>
      <div className={itemStyles.pair}>
        <Field name="day" label={vi.hold.day} type="date" min={firstDay} max={lastDay} required />
        <Field name="time" label={vi.hold.time} type="time" required />
      </div>
      <p>{vi.hold.requestNote}</p>
      <Problem text={error} />
      <button disabled={pending}>{pending ? vi.sell.sending : vi.hold.send}</button>
    </form>
  );
}

export function AcceptForm({ id }: { id: string }) {
  const [error, submit, pending] = useActionState(acceptHold.bind(null, id), undefined);
  return (
    <form action={submit} onSubmit={keepAnswers(submit)}>
      <label htmlFor={`address-${id}`}>{vi.hold.address}</label>
      <input
        id={`address-${id}`}
        name="address"
        required
        maxLength={200}
        autoComplete="street-address"
        aria-describedby={`address-${id}-hint`}
      />
      <p id={`address-${id}-hint`}>{vi.hold.acceptNote}</p>
      <Problem text={error} />
      <button disabled={pending}>{vi.hold.accept}</button>
    </form>
  );
}

/** Opens first when there is a warning, so one wrong tap changes nothing. */
export function StepForm({
  id,
  step,
  label,
  warning,
}: {
  id: string;
  step: Step;
  label: string;
  warning?: string;
}) {
  const [error, submit, pending] = useActionState(takeStep.bind(null, id, step), undefined);
  const form = (
    <form action={submit}>
      {warning && <p>{warning}</p>}
      <Problem text={error} />
      <button className={step === 'confirm' ? undefined : 'button-plain'} disabled={pending}>
        {warning ? vi.hold.sure[step] : label}
      </button>
    </form>
  );
  if (!warning) return form;
  return (
    <details className={styles.step}>
      <summary>{label}</summary>
      {form}
    </details>
  );
}
