'use client';

import { useActionState } from 'react';
import { vi } from '@/messages/vi';
import { signIn } from './actions';

export function SignInForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(signIn, { phone: '' });
  const error = state.error && (
    <p id="error" role="alert" className="status-down">
      {state.error}
    </p>
  );

  if (!state.challenge) {
    return (
      <form action={action} key="phone">
        <label htmlFor="phone">{vi.signIn.phone}</label>
        <input
          id="phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          required
          maxLength={30}
          defaultValue={state.phone}
          aria-invalid={!!state.error}
          aria-describedby={state.error ? 'error' : undefined}
        />
        {error}
        <button name="intent" value="send" disabled={pending}>
          {pending ? vi.signIn.sending : vi.signIn.sendCode}
        </button>
      </form>
    );
  }

  return (
    <form action={action} key="code">
      <input type="hidden" name="next" value={next} />
      <p id="sent-to">{vi.signIn.codeSentTo(state.phone)}</p>
      <label htmlFor="code">{vi.signIn.code}</label>
      <input
        id="code"
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        required
        autoFocus
        maxLength={12}
        aria-invalid={!!state.error}
        aria-describedby={state.error ? 'error sent-to' : 'sent-to'}
      />
      {error}
      <p role="status">{state.notice}</p>
      <button name="intent" value="verify" disabled={pending}>
        {pending ? vi.signIn.checking : vi.signIn.submit}
      </button>
      <div className="secondary">
        <button name="intent" value="resend" formNoValidate disabled={pending}>
          {vi.signIn.resend}
        </button>
        <button name="intent" value="change-phone" formNoValidate disabled={pending}>
          {vi.signIn.changePhone}
        </button>
      </div>
    </form>
  );
}
