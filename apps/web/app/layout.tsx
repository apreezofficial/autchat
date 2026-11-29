import type { ReactNode } from 'react';
import type { Metadata, Viewport } from 'next';
import { Archivo } from 'next/font/google';
import PwaRegister from '@/components/pwa/PwaRegister';
import Toaster from '@/components/ui/Toaster';
import { DESCRIPTION, SITE_NAME, SITE_URL, SOCIAL, TAGLINE } from '@/lib/seo';
import './globals.css';

const archivo = Archivo({ subsets: ['latin'], variable: '--font-archivo', display: 'swap' });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: ${TAGLINE}`, template: `%s | ${SITE_NAME}` },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    'live chat widget',
    'AI customer support',
    'shared inbox',
    'support tickets',
    'WhatsApp support',
    'chat API',
    'webhooks',
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SOCIAL.x.handle,
  alternates: { canonical: '/' },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large' },
  },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    url: SITE_URL,
    title: `${SITE_NAME}: ${TAGLINE}`,
    description: DESCRIPTION,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    site: `@${SOCIAL.x.handle}`,
    creator: `@${SOCIAL.x.handle}`,
    title: `${SITE_NAME}: ${TAGLINE}`,
    description: DESCRIPTION,
  },
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: 'black-translucent' },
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
        <script
          type="application/ld+json"
          // Structured data so search engines understand who we are. Built from constants only.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                {
                  '@type': 'Organization',
                  name: SITE_NAME,
                  url: SITE_URL,
                  logo: `${SITE_URL}/icon.svg`,
                  sameAs: [SOCIAL.x.url],
                },
                {
                  '@type': 'WebSite',
                  name: SITE_NAME,
                  url: SITE_URL,
                  description: DESCRIPTION,
                },
                {
                  '@type': 'SoftwareApplication',
                  name: SITE_NAME,
                  applicationCategory: 'BusinessApplication',
                  operatingSystem: 'Web',
                  offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
                  description: DESCRIPTION,
                },
              ],
            }),
          }}
        />
        {children}
        <PwaRegister />
        <Toaster />
      </body>
    </html>
  );
}
