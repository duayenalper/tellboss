import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';
import InstallApp from './install-app';

export const metadata: Metadata = { title: 'Tellboss 2.0', icons: { apple: '/tellboss-192.png' } };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr">
      <body><InstallApp />{children}</body>
    </html>
  );
}
