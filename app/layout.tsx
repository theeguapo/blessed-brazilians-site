import type { Metadata, Viewport } from 'next';
import { Archivo, Covered_By_Your_Grace } from 'next/font/google';
import 'lenis/dist/lenis.css';
import './globals.css';
import CartProvider from '@/components/CartProvider';
import CartDrawer from '@/components/CartDrawer';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import MotionRoot from '@/components/MotionRoot';

// One family does everything: its width axis goes from a slit (62%) to wide open (125%).
const archivo = Archivo({ subsets: ['latin', 'latin-ext'], axes: ['wdth'], variable: '--font-archivo', display: 'swap' });
// The red pencil.
const pencil = Covered_By_Your_Grace({ subsets: ['latin'], weight: '400', variable: '--font-hand', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Blessed Brazilians', template: '%s · Blessed Brazilians' },
  description: 'Streetwear from Corona, Queens. Brazilian roots. Capítulo 01 out soon.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

// Runs before first paint so elements that animate in start hidden (and stay visible without JS or with reduced motion).
const MOTION_FLAG = `document.documentElement.classList.add(matchMedia('(prefers-reduced-motion: reduce)').matches?'no-motion':'has-motion')`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${pencil.variable}`} suppressHydrationWarning>
      <head>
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
