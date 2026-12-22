'use server';

import { toggleSavedId } from './saved';

export async function toggleSaved(form: FormData) {
  const id = form.get('id');
  if (typeof id === 'string') await toggleSavedId(id);
}
