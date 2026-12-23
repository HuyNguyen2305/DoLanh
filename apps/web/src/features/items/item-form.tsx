'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { startTransition, useActionState, useEffect, useRef, useState } from 'react';
import { Field as LabelledField } from '@/components/field';
import { categories } from '@/features/listings/types';
import { vi } from '@/messages/vi';
import { saveItem, type ItemState } from './actions';
import type { Item } from './items';
import styles from './items.module.css';
import { NewPhotos, type NewPhoto } from './new-photos';
import { Problems } from './file-upload';
import { sendFiles } from './send-files';

type Errors = NonNullable<ItemState['fields']>;

/** Adds an item, or changes the one it is given. today is the date in Vietnam. */
export function ItemForm({ item, today }: { item?: Item; today: string }) {
  const router = useRouter();
  const [photos, setPhotos] = useState<NewPhoto[]>([]);
  const [progress, setProgress] = useState('');
  const [state, save, pending] = useActionState(
    async (prev: ItemState, data: FormData): Promise<ItemState> => {
      const result = await saveItem(item?.id, prev, data);
      if (!result?.savedId) return result ?? {};
      // Photos belong to an item, so they can only follow once it exists.
      const files = photos.map((photo) => photo.file);
      const problems = await sendFiles(result.savedId, 'photo', files, setProgress);
      if (problems.length === 0) router.push(`/do-cua-toi/${result.savedId}`);
      return { ...result, problems };
    },
    {},
  );
  const form = useRef<HTMLFormElement>(null);
  const errors = state.fields ?? {};

  useEffect(() => {
    if (state.fields) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  // The item exists now. Sending the form again would make a second one.
  if (state.savedId && state.problems?.length) {
    return (
      <div>
        <p>{vi.files.someFailed}</p>
        <Problems list={state.problems} />
        <Link href={`/do-cua-toi/${state.savedId}`} className="button">
          {vi.files.toItem}
        </Link>
      </div>
    );
  }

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
      {!item && <NewPhotos photos={photos} onChange={setPhotos} pending={pending} />}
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
      <button disabled={pending || !!state.savedId}>
        {pending || state.savedId ? progress || vi.items.saving : vi.items.save}
      </button>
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
  errors,
  ...props
}: Omit<React.ComponentProps<typeof LabelledField>, 'label' | 'error'> & { errors: Errors }) {
  const label = vi.items.fields[name.split('.').at(-1) as keyof typeof vi.items.fields];
  return <LabelledField name={name} label={label} error={errors[name]} {...props} />;
}
