import Link from 'next/link';
import SignupForm from './SignupForm';

const LINKS: Array<[string, string]> = [['/shop', 'Shop'], ['/#drop', 'Capítulo 01'], ['/#sheet', 'Rolo 01'], ['/#story', 'Story']];

export default function SiteFooter() {
  return (
    <footer className="footer" id="footer" data-tone="dark">
      <div className="footer__top">
        <SignupForm id="email-foot" label="Letters from Queens. Drops first, no spam." thanks="obrigado." />
        <ul className="footer__links">
          {LINKS.map(([href, label]) => <li key={label}><Link href={href}>{label}</Link></li>)}
          <li><a href="https://www.instagram.com/blessed_brazilians" target="_blank" rel="noopener noreferrer">Instagram</a></li>
        </ul>
      </div>
      {/* The light from the room falls across the name. Your cursor moves the sun. */}
      <div className="footer__word display" aria-label="Blessed Brazilians">
        <div className="footer__dim" aria-hidden="true"><span>Blessed</span><span>Brazilians</span></div>
        <div className="footer__sun" aria-hidden="true" />
        <div className="footer__lit" aria-hidden="true"><span>Blessed</span><span>Brazilians</span></div>
      </div>
      <div className="footer__base">
        <span>© {new Date().getFullYear()} Blessed Brazilians</span>
        <span>Corona, Queens, NY</span>
        <span className="hand">a luz brilha nas trevas. Jo 1:5</span>
      </div>
    </footer>
  );
}
