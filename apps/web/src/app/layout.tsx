import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { vi } from '@/messages/vi';
import '@fontsource/be-vietnam-pro/400.css';
import '@fontsource/be-vietnam-pro/600.css';
import '@fontsource/be-vietnam-pro/700.css';
import './globals.css';
import { SiteFooter } from './site-footer';
import { SiteHeader } from './site-header';

export const metadata: Metadata = {
  title: { default: vi.name, template: `%s - ${vi.name}` },
  description: vi.description,
  // Search engines must not list made-up items. Remove together with the sample listings.
  robots: { index: false },
};

export const viewport: Viewport = { viewportFit: 'cover', themeColor: '#17663a' };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <SiteHeader />
        <main id="noi-dung">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
