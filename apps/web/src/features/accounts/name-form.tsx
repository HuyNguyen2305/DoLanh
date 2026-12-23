'use client';

import { useActionState } from 'react';
import { vi } from '@/messages/vi';
import { saveName } from './actions';

export function NameForm({ next, name = '' }: { next: string; name?: string }) {
  const [state, action, pending] = useActionState(saveName, { name });
  return (
    <form action={action}>
      <input type="hidden" name="next" value={next} />
      <label htmlFor="name">{vi.signIn.name}</label>
      <input
        id="name"
        name="name"
        autoComplete="name"
        required
        maxLength={60}
        defaultValue={state.name}
        aria-invalid={!!state.error}
        aria-describedby={state.error ? 'error name-hint' : 'name-hint'}
      />
      <p id="name-hint">{vi.signIn.nameHint}</p>
      {state.error && (
        <p id="error" role="alert" className="status-down">
          {state.error}
        </p>
      )}
      <button disabled={pending}>{pending ? vi.signIn.saving : vi.signIn.saveName}</button>
    </form>
  );
}
