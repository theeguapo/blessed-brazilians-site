import Link from 'next/link';
import SignupForm from './SignupForm';

const LINKS: Array<[string, string]> = [
  ['/shop', 'Shop'], ['/#drop', 'Capítulo 01'], ['/#story', 'Story'], ['/#footer', 'Archive'],
  ['/#footer', 'Size guide'], ['/#footer', 'Contact'],
];

export default function SiteFooter() {
  return (
    <footer className="footer" id="footer">
      <div className="footer__top">
        <SignupForm id="email-foot" label="Letters from Queens. Drops first, no spam." thanks="obrigado." />
        <ul className="footer__links mono">
          {LINKS.map(([href, label]) => <li key={label}><Link href={href}>{label}</Link></li>)}
          <li><a href="https://www.instagram.com/blessed_brazilians" target="_blank" rel="noopener noreferrer">Instagram</a></li>
        </ul>
      </div>
      {/* The wordmark sits in the dark; your cursor is a flashlight. There's a verse hidden in the dark. */}
      <div className="footer__word display" aria-label="Blessed Brazilians" data-cursor="Light">
        <div className="footer__dim" aria-hidden="true">
          <span className="footer__line">Blessed</span><span className="footer__line">Brazilians</span>
        </div>
        <div className="footer__lit" aria-hidden="true">
          <span className="footer__line">Blessed</span><span className="footer__line">Brazilians</span>
          <span className="hand footer__hidden">a luz brilha nas trevas. Jo 1:5</span>
        </div>
      </div>
      <div className="footer__base mono">
        <span>© {new Date().getFullYear()} Blessed Brazilians</span>
        <span>Corona, Queens, NY</span>
        <span className="hand footer__secret">Jo 15:5</span>
      </div>
    </footer>
  );
}
