import { startTransition } from 'react';

/** React empties a form after its action, which would throw away the answers on a mistake. */
export const keepAnswers =
  (submit: (form: FormData) => void) => (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    // With the button that was pressed, because it can carry an answer too.
    const data = new FormData(event.currentTarget, event.nativeEvent.submitter);
    startTransition(() => submit(data));
  };
