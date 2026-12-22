'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useCart } from './CartProvider';

const NAV: Array<[string, string]> = [
  ['/shop', 'Shop'],
  ['/#drop', 'Capítulo 01'],
  ['/#sheet', 'Rolo 01'],
  ['/#story', 'Story'],
  
];

export default function SiteHeader() {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const pathname = usePathname();
  const [times, setTimes] = useState({ qns: '--:--', sp: '--:--' });

  useEffect(() => setMenu(false), [pathname]);
  useEffect(() => {
    const fmt = (tz: string) => new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit' }).format(new Date());
    const tick = () => setTimes({ qns: fmt('America/New_York'), sp: fmt('America/Sao_Paulo') });
    tick();
    const t = setInterval(tick, 15000);
    return () => clearInterval(t);
  }, []);

  return (
    <>
      <header className="nav">
        <Link href="/" className="nav__logo">Blessed Brazilians</Link>
        <nav className="nav__links" aria-label="Main">
          {NAV.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <div className="nav__meta">
          <span className="clock">Queens {times.qns}</span>
          <span className="clock">São Paulo {times.sp}</span>
          <button className="nav__bag" onClick={() => setOpen(true)}>Bag <span className="badge">{count}</span></button>
        </div>
        <div className="nav__mobile">
          <button className="nav__bag" onClick={() => setOpen(true)}>Bag <span className="badge">{count}</span></button>
          <button className="nav__burger" aria-expanded={menu} aria-controls="mobile-menu" onClick={() => setMenu(m => !m)}>
            {menu ? 'Close' : 'Menu'}
          </button>
        </div>
      </header>
      <div className="mobile-menu" id="mobile-menu" hidden={!menu}>
        {NAV.map(([href, label]) => <Link key={href} href={href} onClick={() => setMenu(false)}>{label}</Link>)}
      </div>
    </>
  );
}
