'use client';

import { startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { categories } from '@/features/listings/types';
import { vi } from '@/messages/vi';
import { saveItem, type ItemState } from './actions';
import type { Item } from './items';
import styles from './items.module.css';

type Errors = NonNullable<ItemState['fields']>;

/** Adds an item, or changes the one it is given. today is the date in Vietnam. */
export function ItemForm({ item, today }: { item?: Item; today: string }) {
  const [state, save, pending] = useActionState(saveItem.bind(null, item?.id), {});
  const form = useRef<HTMLFormElement>(null);
  const errors = state.fields ?? {};

  useEffect(() => {
    if (state.fields) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  return (
    <form
      ref={form}
      action={save}
      className={styles.form}
      onSubmit={(event) => {
        // React empties a form after its action, which would throw away the answers on a mistake.
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => save(data));
      }}
    >
      <fieldset>
        <legend>{vi.items.category}</legend>
        <div className={styles.choices}>
          {categories.map((category) => (
            <label key={category}>
              <input
                type="radio"
                name="category"
                value={category}
                required
                defaultChecked={item?.category === category}
              />
              {vi.categories[category]}
            </label>
          ))}
        </div>
        {errors.category && <p className="status-down">{errors.category}</p>}
        <Field name="name" value={item?.name} hint={vi.items.hints.name} errors={errors} required />
      </fieldset>

      <fieldset>
        <legend>{vi.items.purchase}</legend>
        <div className={styles.pair}>
          <Field
            name="purchasedOn"
            type="date"
            max={today}
            value={item?.purchasedOn}
            errors={errors}
            required
          />
          <Field
            name="purchaseTime"
            type="time"
            value={item?.purchaseTime}
            hint={vi.items.hints.purchaseTime}
            errors={errors}
          />
        </div>
        <Field
          name="pricePaid"
          inputMode="numeric"
          value={item && item.pricePaid.toLocaleString('vi-VN')}
          hint={vi.items.hints.pricePaid}
          errors={errors}
          required
        />
      </fieldset>

      <fieldset>
        <legend>{vi.items.about}</legend>
        <div className={styles.pair}>
          <Field name="brand" value={item?.brand} errors={errors} />
          <Field name="model" value={item?.model} errors={errors} />
          <Field name="size" value={item?.size} hint={vi.items.hints.size} errors={errors} />
          <Field name="material" value={item?.material} errors={errors} />
        </div>
      </fieldset>

      <CoverageFields kind="warranty" item={item} errors={errors} />
      <CoverageFields kind="insurance" item={item} errors={errors} />

      {state.error && (
        <p role="alert" className="status-down">
          {state.error}
        </p>
      )}
      <button disabled={pending}>{pending ? vi.items.saving : vi.items.save}</button>
    </form>
  );
}

function CoverageFields({
  kind,
  item,
  errors,
}: {
  kind: 'warranty' | 'insurance';
  item?: Item;
  errors: Errors;
}) {
  const saved = item?.[kind];
  const [open, setOpen] = useState(!!saved);
  return (
    <fieldset>
      <legend>{vi.items[kind]}</legend>
      <label className={styles.check}>
        <input
          type="checkbox"
          name={kind}
          checked={open}
          onChange={(event) => setOpen(event.target.checked)}
        />
        {vi.items.has[kind]}
      </label>
      {open && (
        <div className={styles.pair}>
          <Field name={`${kind}.provider`} value={saved?.provider} errors={errors} required />
          <Field
            name={`${kind}.number`}
            value={saved?.number}
            hint={vi.items.hints.number}
            errors={errors}
          />
          <Field
            name={`${kind}.startsOn`}
            type="date"
            value={saved?.startsOn}
            hint={vi.items.hints.startsOn}
            errors={errors}
          />
          <Field
            name={`${kind}.endsOn`}
            type="date"
            value={saved?.endsOn}
            errors={errors}
            required
          />
          <label className={styles.check}>
            <input
              type="checkbox"
              name={`${kind}.transferable`}
              defaultChecked={saved?.transferable}
            />
            {vi.items.transferable}
          </label>
        </div>
      )}
    </fieldset>
  );
}

function Field({
  name,
  value,
  hint,
  errors,
  required,
  ...input
}: {
  name: string;
  value?: string;
  hint?: string;
  errors: Errors;
  required?: boolean;
} & Pick<React.ComponentProps<'input'>, 'type' | 'max' | 'inputMode'>) {
  const label = vi.items.fields[name.split('.').at(-1) as keyof typeof vi.items.fields];
  const error = errors[name];
  const describedBy = [error && `${name}-error`, hint && `${name}-hint`].filter(Boolean).join(' ');
  return (
    <div>
      <label htmlFor={name}>
        {label} {!required && <small>{vi.items.optional}</small>}
      </label>
      <input
        id={name}
        name={name}
        defaultValue={value}
        required={required}
        maxLength={input.type ? undefined : 100}
        aria-invalid={!!error}
        aria-describedby={describedBy || undefined}
        {...input}
      />
      {error && (
        <p id={`${name}-error`} className="status-down">
          {error}
        </p>
      )}
      {hint && <p id={`${name}-hint`}>{hint}</p>}
    </div>
  );
}
