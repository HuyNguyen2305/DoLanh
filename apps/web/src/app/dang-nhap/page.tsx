import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { NameForm } from '@/features/accounts/name-form';
import { SignInForm } from '@/features/accounts/sign-in-form';
import { safeNextPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.signIn.title };

export default async function SignInPage({ searchParams }: PageProps<'/dang-nhap'>) {
  const next = safeNextPath((await searchParams).tiep);
  const user = await getUser();
  if (user?.displayName) redirect(next);

  return (
    <div className="narrow page">
      <h1>{user ? vi.signIn.nameTitle : vi.signIn.title}</h1>
      {user ? <NameForm next={next} /> : <SignInForm next={next} />}
    </div>
  );
}
