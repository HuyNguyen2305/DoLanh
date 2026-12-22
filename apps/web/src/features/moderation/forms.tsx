'use client';

import { useActionState } from 'react';
import { keepAnswers } from '@/lib/keep-answers';
import { vi } from '@/messages/vi';
import { decide, restore, sendReport } from './actions';
import styles from './moderation.module.css';
import type { Action } from './reports';

const Problem = ({ text }: { text?: string }) =>
  text && (
    <p role="alert" className="status-down">
      {text}
    </p>
  );

type Choice = { value: string; label: string; hint?: string };

function Choices({
  name,
  legend,
  choices,
  first,
}: {
  name: string;
  legend: string;
  choices: Choice[];
  first?: boolean;
}) {
  return (
    <fieldset className={styles.choices}>
      <legend>{legend}</legend>
      {choices.map(({ value, label, hint }, i) => (
        <label key={value}>
          <input
            type="radio"
            name={name}
            value={value}
            required
            defaultChecked={first && i === 0}
          />
          <span>
            {label}
            {hint && <small>{hint}</small>}
          </span>
        </label>
      ))}
    </fieldset>
  );
}

export function ReportForm({
  word,
  id,
  reasons,
}: {
  word: string;
  id: string;
  reasons: (keyof typeof vi.report.reasons)[];
}) {
  const [error, submit, pending] = useActionState(sendReport.bind(null, word, id), undefined);
  return (
    <form action={submit} onSubmit={keepAnswers(submit)}>
      <Choices
        name="reason"
        legend={vi.report.reason}
        choices={reasons.map((value) => ({ value, label: vi.report.reasons[value] }))}
      />
      <label htmlFor="note">{vi.report.note}</label>
      <textarea id="note" name="note" rows={5} maxLength={1000} aria-describedby="note-hint" />
      <p id="note-hint" className={styles.hint}>
        {vi.report.noteHint}
      </p>
      <Problem text={error} />
      <button disabled={pending}>{pending ? vi.sell.sending : vi.report.send}</button>
    </form>
  );
}

export function DecisionForm({
  id,
  actions,
  people,
}: {
  id: string;
  actions: Action[];
  people: { id: string; name: string }[];
}) {
  const [error, submit, pending] = useActionState(decide.bind(null, id), undefined);
  return (
    <form action={submit} onSubmit={keepAnswers(submit)}>
      <Choices
        name="action"
        legend={vi.report.action}
        choices={actions.map((value) => ({ value, ...vi.report.actions[value] }))}
      />
      {people.length > 0 && (
        <Choices
          name="suspend"
          legend={vi.report.suspend}
          first
          choices={[
            { value: '', label: vi.report.suspendNobody },
            ...people.map((p) => ({
              value: p.id,
              label: vi.report.suspendOne(p.name),
              hint: vi.report.suspendHint,
            })),
          ]}
        />
      )}
      <label htmlFor="note">{vi.report.why}</label>
      <textarea id="note" name="note" rows={3} maxLength={1000} aria-describedby="note-hint" />
      <p id="note-hint" className={styles.hint}>
        {vi.report.whyHint}
      </p>
      <Problem text={error} />
      <button disabled={pending}>{pending ? vi.sell.sending : vi.report.decide}</button>
    </form>
  );
}

export function RestoreForm({ id }: { id: string }) {
  const [error, submit, pending] = useActionState(restore.bind(null, id), undefined);
  return (
    <form action={submit}>
      <Problem text={error} />
      <button className="button-plain" disabled={pending}>
        {vi.report.restore}
      </button>
    </form>
  );
}
