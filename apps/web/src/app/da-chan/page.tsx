import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { BlockForm } from '@/features/accounts/block-form';
import { getBlocks } from '@/features/accounts/blocks';
import styles from '@/features/moderation/moderation.module.css';
import { signInPath } from '@/lib/next-path';
import { getUser } from '@/lib/session';
import { vi } from '@/messages/vi';

export const metadata: Metadata = { title: vi.block.title };

export default async function BlocksPage() {
  if (!(await getUser())) redirect(signInPath('/da-chan'));
  const people = await getBlocks();
  return (
    <div className="form-page page">
      <h1>{vi.block.title}</h1>
      <p>{people.length > 0 ? vi.block.intro : vi.block.none}</p>
      {people.length > 0 && (
        <ul className={styles.list}>
          {people.map(({ id, name }) => (
            <li key={id}>
              <strong>{name}</strong>
              <BlockForm id={id} name={name} blocked />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
