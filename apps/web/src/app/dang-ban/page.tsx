import { redirect } from 'next/navigation';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';

/** The way in for sellers: sign in, get verified, then your items. */
export default async function SellPage() {
  const user = await getUser();
  if (!user?.displayName) redirect(signInPath('/dang-ban'));
  if (!user.verified) redirect('/xac-minh');
  redirect('/do-cua-toi');
}
