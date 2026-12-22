import { connection } from 'next/server';
import { isApiHealthy } from '@/lib/api';
import { vi } from '@/messages/vi';

export default async function HomePage() {
  await connection(); // Check on every visit, never once at build time.
  const healthy = await isApiHealthy();

  return (
    <main>
      <h1>{vi.name}</h1>
      <p>{vi.description}</p>
      <p>{vi.comingSoon}</p>
      <p className={healthy ? 'status-ok' : 'status-down'}>
        {healthy ? vi.systemOk : vi.systemDown}
      </p>
    </main>
  );
}
