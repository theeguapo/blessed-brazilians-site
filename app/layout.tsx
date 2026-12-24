import type { Metadata, Viewport } from 'next';
import 'lenis/dist/lenis.css';
import './globals.css';
import CartProvider from '@/components/CartProvider';
import CartDrawer from '@/components/CartDrawer';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import MotionRoot from '@/components/MotionRoot';

export const metadata: Metadata = {
  title: { default: 'Blessed Brazilians', template: '%s · Blessed Brazilians' },
  description: 'Streetwear from Corona, Queens. Brazilian roots. From our youth group in Corona, Queens.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

// "Revelação" pairing (Archivo Condensed + Instrument Serif + JetBrains Mono, Permanent Marker for notes) is the default.
// The other pairings stay loaded while the Design panel (?design=1) is in use; drop them once the look is final.
const FONTS =
  'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=JetBrains+Mono:wght@400;500&family=Permanent+Marker&family=Space+Grotesk:wght@400;500;700&family=Instrument+Serif:ital@0;1&family=IBM+Plex+Mono:wght@400;500&family=Caveat:wght@600&family=Anton&family=Inter+Tight:wght@400;500;700&family=Rock+Salt&display=swap';

// Runs before first paint so elements that animate in start hidden (and stay visible without JS or with reduced motion).
const MOTION_FLAG = `document.documentElement.classList.add(matchMedia('(prefers-reduced-motion: reduce)').matches?'no-motion':'has-motion')`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-fonts="4" data-accent="none" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={FONTS} />
        <script dangerouslySetInnerHTML={{ __html: MOTION_FLAG }} />
      </head>
      <body>
        <CartProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
          <CartDrawer />
          <MotionRoot />
        </CartProvider>
      </body>
    </html>
  );
}
