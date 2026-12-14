import type { Metadata, Viewport } from 'next';
import 'lenis/dist/lenis.css';
import './globals.css';

export const metadata: Metadata = {
  title: 'Blessed Brazilians · Capítulo 01',
  description: 'Streetwear from Corona, Queens. Brazilian roots. Capítulo 01 out soon.',
};

export const viewport: Viewport = { width: 'device-width', initialScale: 1 };

// All three font pairings load while the look is still being chosen (see the Design panel).
// Once Bryan picks one, load only that pairing.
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
      <body>{children}</body>
    </html>
  );
}
