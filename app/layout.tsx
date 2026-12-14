import type { Metadata, Viewport } from 'next';
import 'lenis/dist/lenis.css';
import './globals.css';
import CartProvider from '@/components/CartProvider';
import CartDrawer from '@/components/CartDrawer';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';

export const metadata: Metadata = {
  title: { default: 'Blessed Brazilians', template: '%s · Blessed Brazilians' },
  description: 'Streetwear from Corona, Queens. Brazilian roots. Capítulo 01 out soon.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

// Marcador pairing (Permanent Marker + Space Grotesk) is the default. The other two pairings
// stay loaded while the Design panel is still on the homepage; drop them once the look is final.
const FONTS =
  'https://fonts.googleapis.com/css2?family=Permanent+Marker&family=Space+Grotesk:wght@400;500;700&family=Instrument+Serif:ital@0;1&family=IBM+Plex+Mono:wght@400;500&family=Caveat:wght@600&family=Anton&family=Inter+Tight:wght@400;500;700&family=Rock+Salt&display=swap';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-fonts="1" data-accent="none" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link rel="stylesheet" href={FONTS} />
      </head>
      <body>
        <CartProvider>
          <SiteHeader />
          {children}
          <SiteFooter />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
