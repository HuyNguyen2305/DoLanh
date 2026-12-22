'use client';

import { vi } from '@/messages/vi';

export default function ErrorPage() {
  return (
    <div className="narrow page">
      <h1>{vi.name}</h1>
      <p className="status-down">{vi.systemDown}</p>
    </div>
  );
}
