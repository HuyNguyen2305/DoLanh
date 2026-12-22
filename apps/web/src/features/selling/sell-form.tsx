'use client';

import { startTransition, useActionState, useEffect, useRef } from 'react';
import { Field } from '@/components/field';
import styles from '@/features/items/items.module.css';
import { conditions } from '@/features/listings/types';
import { vi } from '@/messages/vi';
import { submitListing } from './actions';
import type { OwnListing } from './selling';

/** last is the item's previous listing, so trying again does not start from nothing. */
export function SellForm({
  itemId,
  last,
  firstDay,
  lastDay,
}: {
  itemId: string;
  last?: OwnListing;
  firstDay: string;
  lastDay: string;
}) {
  const [state, submit, pending] = useActionState(submitListing.bind(null, itemId), {});
  const form = useRef<HTMLFormElement>(null);
  const errors = state.fields ?? {};

  useEffect(() => {
    if (state.fields) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  return (
    <form
      ref={form}
      action={submit}
      className={styles.form}
      onSubmit={(event) => {
        // React empties a form after its action, which would throw away the answers on a mistake.
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        startTransition(() => submit(data));
      }}
    >
      <Field
        name="price"
        label={vi.sell.price}
        inputMode="numeric"
        value={last?.price.toLocaleString('vi-VN')}
        hint={vi.sell.hints.price}
        error={errors.price}
        required
      />
      <fieldset>
        <legend>{vi.facts.condition}</legend>
        <div className={styles.choices}>
          {conditions.map((condition) => (
            <label key={condition}>
              <input
                type="radio"
                name="condition"
                value={condition}
                required
                defaultChecked={last?.condition === condition}
              />
              {vi.conditions[condition]}
            </label>
          ))}
        </div>
        {errors.condition && <p className="status-down">{errors.condition}</p>}
        <div>
          <label htmlFor="flaws">
            {vi.facts.flaws} <small>{vi.optional}</small>
          </label>
          <textarea
            id="flaws"
            name="flaws"
            rows={3}
            maxLength={500}
            defaultValue={last?.flaws}
            aria-invalid={!!errors.flaws}
            aria-describedby="flaws-hint"
          />
          {errors.flaws && <p className="status-down">{errors.flaws}</p>}
          <p id="flaws-hint">{vi.sell.hints.flaws}</p>
        </div>
      </fieldset>
      <fieldset>
        <legend>{vi.sell.pickup}</legend>
        <div className={styles.pair}>
          <Field
            name="ward"
            label={vi.sell.ward}
            value={last?.ward}
            hint={vi.sell.hints.ward}
            error={errors.ward}
            required
          />
          <Field
            name="mustGoBy"
            label={vi.sell.mustGoBy}
            type="date"
            min={firstDay}
            max={lastDay}
            hint={vi.sell.hints.mustGoBy}
            error={errors.mustGoBy}
            required
          />
        </div>
      </fieldset>
      {state.error && (
        <p role="alert" className="status-down">
          {state.error}
        </p>
      )}
      <button disabled={pending}>{pending ? vi.sell.sending : vi.sell.submit}</button>
    </form>
  );
}
