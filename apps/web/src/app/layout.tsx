import type { Metadata, Viewport } from 'next';
import './globals.css';
import './polish.css';
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from '@/lib/site';

const description = 'দেশ-বিদেশের সর্বশেষ সংবাদ, বিশ্লেষণ ও প্রতিবেদন — জাতীয়, রাজনীতি, অর্থনীতি, খেলাধুলা, বিনোদনসহ সব বিভাগের খবর এক জায়গায়।';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description,
  applicationName: SITE_NAME,
  openGraph: {
    type: 'website',
    locale: 'bn_BD',
    siteName: SITE_NAME,
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description,
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: `${SITE_NAME} | ${SITE_TAGLINE}`,
    description,
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#101d2d',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="bn">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  );
}
