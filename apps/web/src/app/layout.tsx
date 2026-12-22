import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { vi } from '@/messages/vi';
import './globals.css';

export const metadata: Metadata = { title: vi.name, description: vi.description };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
