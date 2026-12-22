import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { NameForm } from '@/features/accounts/name-form';
import { SignInForm } from '@/features/accounts/sign-in-form';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: `${vi.signIn.title} - ${vi.name}` };

export default async function SignInPage() {
  const user = await getUser();
  if (user?.displayName) redirect('/');

  return (
    <main>
      <h1>{user ? vi.signIn.nameTitle : vi.signIn.title}</h1>
      {user ? <NameForm /> : <SignInForm />}
    </main>
  );
}
