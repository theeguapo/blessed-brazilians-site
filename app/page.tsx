import Scribble from '@/components/Scribble';
import Motion from '@/components/Motion';
import SignupForm from '@/components/SignupForm';
import ProductCard from '@/components/ProductCard';
import Link from 'next/link';
import { getFeatured } from '@/lib/products';

// Re-fetch products from Wix at most every 5 minutes.
export const revalidate = 300;

// Drop date is a GUESS until confirmed.
const DROP_AT = '2027-01-17T19:00:00-05:00';

const words = (text: string) =>
  text.split(' ').map((w, i) => (
    <span key={i}>
      <span className="w">{w}</span>{' '}
    </span>
  ));

const LOOKS = [
  { img: 'look-1', cap: '01 / Varsity, 8:12 AM' },
  { img: 'look-2', cap: '02 / Hoodie, rooftop', up: true },
  { img: 'look-3', cap: '03 / The steps', note: 'Sl 23' },
  { img: 'look-4', cap: '04 / Beanie', up: true },
  { img: 'look-5', cap: '05 / After service' },
];

export default async function Home() {
  const { items, source } = await getFeatured(8);

  return (
    <>
      <Motion />

      {/* Loader */}
      <div className="loader" aria-hidden="true">
        <div className="loader__mark">
          <span className="hand">BB</span>
          <Scribble shape="ellipse" seed={3} w={220} h={140} />
        </div>
        <span className="loader__count mono">000</span>
      </div>

      <main id="top">
        {/* Hero */}
        <section className="hero">
          <div className="hero__media">
            <img src="/img/hero.jpg" alt="Placeholder: flash photo of the crew at night in Corona, Queens" />
            <div className="grain" />
          </div>
          <div className="hero__title">
            <h1 className="display write">Capítulo&nbsp;01</h1>
            <Scribble shape="underline" seed={7} w={600} h={60} className="hero__underline" />
            <p className="hand hero__note write">domingo.</p>
          </div>
          <div className="hero__foot mono">
            <span>Corona, Queens → São Paulo</span>
            <span className="hero__scroll">Scroll</span>
            <span>Drop 17.01.27*</span>
          </div>
        </section>

        {/* Marquee */}
        <div className="marquee mono" aria-hidden="true">
          <div className="marquee__inner">
            {[0, 1].map(i => (
              <span key={i}>Capítulo 01 ✦ Domingo ✦ Queens, NY ✦ São Paulo ✦ Feito à mão ✦ Heavyweight cotton ✦&nbsp;</span>
            ))}
          </div>
        </div>

        {/* Statement */}
        <section className="statement">
          <p className="statement__kicker mono">( 01 ) Who we are</p>
          <p className="statement__text body-xl">
            {words('It started as a')}
            <span className="circled w">
              youth group
              <Scribble shape="ellipse" seed={11} w={220} h={120} stretch />
            </span>{' '}
            {words('in Corona, Queens. Brazilian families, borrowed basements, too many friends in one car. It still is. The clothes just got better.')}
          </p>
          <div className="aside-wrap">
            <Scribble shape="arrow" seed={5} w={160} h={90} className="arrow" />
            <p className="statement__aside hand write">every piece funds the next trip.</p>
          </div>
        </section>

        {/* Drop */}
        <section className="drop" id="drop">
          <div className="drop__pin">
            <div className="drop__track">
              <div className="drop__intro">
                <p className="mono">( 02 ) New drop</p>
                <h2 className="display write">Domingo</h2>
                <p className="drop__copy">Capítulo 01. Five looks shot on a Sunday, from the church steps to the 7 train. Heavyweight cotton, made to be worn in.</p>
                <p className="mono drop__hint">Keep scrolling →</p>
              </div>
              {LOOKS.map(l => (
                <figure key={l.img} className={`look${l.up ? ' look--up' : ''}`}>
                  <img src={`/img/${l.img}.jpg`} alt={`Placeholder ${l.cap}`} loading="lazy" />
                  <figcaption className="mono">{l.cap}</figcaption>
                  {l.note && <span className="hand look__note">{l.note}</span>}
                </figure>
              ))}
            </div>
          </div>

          <div className="drop__info">
            <div className="countdown">
              <p className="mono">Capítulo 01 opens in</p>
              <div className="countdown__nums display" data-drop={DROP_AT}>
                {[['d', 'days'], ['h', 'hrs'], ['m', 'min'], ['s', 'sec']].map(([u, label]) => (
                  <span key={u}><b data-u={u}>00</b><i className="mono">{label}</i></span>
                ))}
              </div>
            </div>
            <SignupForm id="email-drop" label="Get in one hour early" thanks="you&apos;re on the list." />
          </div>
        </section>

        {/* Shop */}
        <section className="shop" id="shop">
          <div className="shop__head">
            <p className="mono">( 03 ) Shop</p>
            <h2 className="display write">A loja</h2>
            <p className="mono shop__hint">Hover a piece. Each one has a note.</p>
          </div>
          {source === 'sample' && <p className="mono sample-note">Sample products. Live Wix products appear once the store is connected.</p>}
          <div className="grid">
            {items.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
          </div>
          <Link className="shop__all mono" href="/shop">View all pieces →</Link>
        </section>

        {/* Story */}
        <section className="story" id="story">
          <div className="story__stack">
            {[1, 2, 3].map(n => (
              <img key={n} className={`polaroid p${n}`} src={`/img/story-${n}.jpg`} alt={`Placeholder archive photo ${n}`} loading="lazy" />
            ))}
          </div>
          <div className="story__text">
            <p className="mono">( 04 ) Archive</p>
            <h2 className="display write">Blessed looks different.</h2>
            <p>No slogans on the front. The meaning is in the names, the tags and the people wearing it. Ask someone in the crew what their piece means and you&apos;ll get a story.</p>
            <a href="#story" className="link mono">Read the story →</a>
          </div>
        </section>
      </main>

      {/* Design panel: review tool while fonts and accent are being chosen. Remove before launch. */}
      <aside className="panel mono" data-panel>
        <button className="panel__toggle" aria-expanded="false">Design ✎</button>
        <div className="panel__body" hidden>
          <p className="panel__title">Fonts</p>
          <button data-set-fonts="1">1 · Marcador <small>Permanent Marker + Space Grotesk</small></button>
          <button data-set-fonts="2">2 · Editorial <small>Instrument Serif + IBM Plex Mono + Caveat</small></button>
          <button data-set-fonts="3">3 · Rua <small>Anton + Inter Tight + Rock Salt</small></button>
          <p className="panel__title">Accent</p>
          <button data-set-accent="none">Black &amp; white only</button>
          <button data-set-accent="red">Marker red <small>#E3262D</small></button>
          <button data-set-accent="green">Bandeira green <small>#0E7A3F</small></button>
        </div>
      </aside>
    </>
  );
}
