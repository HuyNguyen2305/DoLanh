import { vi } from '@/messages/vi';

type Props = {
  name: string;
  label: string;
  value?: string;
  hint?: string;
  error?: string;
  required?: boolean;
} & Pick<React.ComponentProps<'input'>, 'type' | 'min' | 'max' | 'inputMode'>;

/** A labelled input with its hint and what is wrong with it. */
export function Field({ name, label, value, hint, error, required, ...input }: Props) {
  const describedBy = [error && `${name}-error`, hint && `${name}-hint`].filter(Boolean).join(' ');
  return (
    <div>
      <label htmlFor={name}>
        {label} {!required && <small>{vi.optional}</small>}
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
