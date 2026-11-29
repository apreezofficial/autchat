import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import PwaRegister from '@/components/pwa/PwaRegister';
import Toaster from '@/components/ui/Toaster';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], variable: '--font-archivo', display: 'swap' });

export const metadata: Metadata = {
  title: 'autchat',
  description: 'Customer conversations handled by AI and your team.',
  applicationName: 'autchat',
  appleWebApp: { capable: true, title: 'autchat', statusBarStyle: 'black-translucent' },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: '#141415',
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={archivo.variable}>
      <body>
        {children}
        <PwaRegister />
        <Toaster />
      </body>
    </html>
  );
}
