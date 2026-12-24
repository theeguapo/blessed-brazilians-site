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

/* Contact sheet frames. Photos live in public/img: replace a file with the same name to swap it. */
const LOOKS = [
  { img: 'look-1', cap: 'Hoodie, lollipop' },
  { img: 'look-2', cap: 'Whatever God says' },
  { img: 'look-3', cap: 'Try Jesus, night tide', note: 'fishers of men.' },
  { img: 'look-4', cap: 'Whatever God says, on stage' },
  { img: 'look-5', cap: 'Try Jesus, look up' },
  { img: 'look-6', cap: 'Whatever God says, outside', note: 'Jo 2:5' },
  { img: 'look-7', cap: 'Grey set, BB' },
  { img: 'look-8', cap: 'Fruit of the Spirit', note: 'Gl 5:22' },
];

const MARQUEE = ['Try Jesus', 'Corona, Queens', 'Spread the Gospel', 'God Made.', 'Whatever God says', 'Fruit of the Spirit'];

/* Home church. Address from public church directories (devout.org, churcheslist.com, disciplepair.com). */
const CHURCH = { name: 'Luso Brazilian Church', street: '96-11 34th Ave', city: 'Corona, NY 11368' };
const MAPS = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Luso Brazilian Church 96-11 34th Ave Corona NY 11368');
const IG = 'https://www.instagram.com/blessed_brazilians';

export default async function Home() {
  const { items, source } = await getFeatured(8);

  return (
    <>
      <Motion />

      {/* Loader: loading the film, then the first flash */}
      <div className="loader" aria-hidden="true">
        <div className="loader__vf vf"><i /><i /><i /><i /></div>
        <p className="loader__top mono"><span>Carregando filme</span><span>BB 400 · 36 exp</span></p>
        <p className="loader__count display">00</p>
        <p className="loader__bot mono"><span>Corona, Queens</span><span>@blessed_brazilians</span></p>
        <div className="loader__flash" />
      </div>

      <main id="top">
        {/* Hero: dark room, your cursor is the light. Click for flash. */}
        <section className="hero" data-cursor="Flash">
          <div className="hero__media">
            <img className="hero__dark" src="/img/hero.jpg" alt="" />
            <div className="hero__lit">
              <img src="/img/hero.jpg" alt="The Blessed Brazilians crew, seven friends in Try Jesus, Spread the Gospel and God Made. pieces" />
              <span className="hand hero__secret">Jo 1:5</span>
            </div>
            <div className="grain" />
          </div>
          <div className="hero__flash" aria-hidden="true" />
          <div className="hero__title">
            <p className="mono hero__kicker">Blessed Brazilians · Corona, Queens</p>
            <div className="hero__hwrap">
              <h1 className="display hero__h1" data-split-manual>Luz do mundo</h1>
              <p className="hand hero__note write">Mt 5:14</p>
            </div>
            <Scribble shape="underline" seed={7} w={600} h={60} className="hero__underline" />
          </div>
          <div className="hero__foot mono">
            <span>Corona, Queens, NY</span>
            <span className="hero__hint">
              <span className="only-fine">Move the light · click for flash</span>
              <span className="only-touch">Tap for flash</span>
            </span>
            <span>Drop 17.01.27*</span>
          </div>
        </section>

        {/* Marquee */}
        <div className="marquee" aria-hidden="true">
          <div className="marquee__inner">
            {[0, 1].map(i => (
              <span key={i} className="marquee__set">
                {MARQUEE.map((m, j) => (
                  <span key={j}><span className={`display${j % 2 ? ' o' : ''}`}>{m}</span><i className="mono">+</i></span>
                ))}
              </span>
            ))}
          </div>
        </div>

        {/* Revelar: develop / reveal */}
        <section className="statement">
          <p className="statement__kicker mono" data-scramble>( 01 ) Revelar</p>
          <div className="define">
            <h2 className="define__word serif" data-split>re·ve·lar</h2>
            <p className="define__phon mono">/he.ve.ˈlaʁ/ · verbo · português</p>
            <ol className="define__list">
              <li><span className="mono">1.</span> to develop film. To bring an image up out of the dark.</li>
              <li><span className="mono">2.</span> to reveal what was there all along.</li>
            </ol>
          </div>
          <p className="statement__text body-xl">
            {words('It started as a')}
            <span className="circled w">
              youth group
              <Scribble shape="ellipse" seed={11} w={220} h={120} stretch />
            </span>{' '}
            {words('at a Brazilian church in Corona, Queens. Same friends, same church, same faith. We just started making the clothes we wanted to wear.')}
          </p>
          <div className="aside-wrap">
            <Scribble shape="arrow" seed={5} w={160} h={90} className="arrow" />
            <p className="statement__aside hand write">every piece supports the youth group.</p>
          </div>
        </section>

        {/* The cross of light: a slit in a dark wall opens into the drop */}
        <section className="aperture" id="drop">
          <div className="aperture__pin">
            <div className="aperture__glow" aria-hidden="true"><i /></div>
            <div className="aperture__win">
              <img src="/img/drop-cover.jpg" alt="Spread the Gospel tee from the back, under a spotlight" />
              <div className="grain" />
            </div>
            <div className="aperture__shade" aria-hidden="true" />
            <div className="vf vf--ap" aria-hidden="true"><i /><i /><i /><i /></div>
            <div className="hud mono" aria-hidden="true">
              <span className="hud__tl"><b className="hud__rec" /> AF-S · <span data-hud="focus">0.6 m</span></span>
              <span className="hud__tr">BB 400 · 35mm</span>
              <span className="hud__bl"><span data-hud="f">f/16</span> · <span data-hud="exp">1/1000</span> · ISO 400</span>
              <span className="hud__br">Corona, NY</span>
            </div>
            <p className="aperture__line hand" aria-hidden="true">a luz entra.</p>
            <div className="aperture__title">
              <p className="mono aperture__kicker">( 02 ) New drop · Spread the</p>
              <h2 className="display aperture__h2" data-split-manual>Gospel</h2>
              <p className="aperture__copy">Try Jesus. Spread the Gospel. God Made. Heavyweight cotton, made to be worn in.</p>
            </div>
          </div>
        </section>

        {/* Contact sheet: frames develop from negative as you scroll */}
        <section className="film">
          <div className="film__pin">
            <div className="film__track">
              <div className="film__intro">
                <p className="mono" data-scramble>( 03 ) Lookbook</p>
                <h2 className="display" data-split>The youth</h2>
                <p className="film__copy">No models. Just people from our youth group, wearing what we make.</p>
                <p className="mono film__hint"><span className="only-fine">Keep scrolling →</span><span className="only-touch">Swipe →</span></p>
              </div>
              <div className="film__strip">
                {LOOKS.map((l, i) => (
                  <figure key={l.img} className="frame" data-frame data-tilt data-cursor={`Frame ${String(i + 1).padStart(2, '0')}`}>
                    <span className="frame__edge mono"><span>BB 400</span><span>▸ {i + 1}A</span></span>
                    <div className="frame__img">
                      <img src={`/img/${l.img}.jpg`} alt={`Look ${i + 1}: ${l.cap}`} loading="lazy" />
                      <span className="frame__leak" aria-hidden="true" />
                    </div>
                    <figcaption className="mono">{String(i + 1).padStart(2, '0')} / {l.cap}</figcaption>
                    {l.note && <span className="hand frame__note">{l.note}</span>}
                  </figure>
                ))}
              </div>
            </div>
          </div>

          <div className="drop__info">
            <div className="countdown">
              <p className="mono">Next drop opens in</p>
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
            <p className="mono" data-scramble>( 04 ) Shop</p>
            <h2 className="display" data-split>The pieces</h2>
            <p className="mono shop__hint">Hover a piece. Each one has a note.</p>
          </div>
          {source === 'sample' && <p className="mono sample-note">Sample products. Live Wix products appear once the store is connected.</p>}
          <div className="grid">
            {items.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}
          </div>
          <Link className="shop__all mono" href="/shop">View all pieces →</Link>
        </section>

        {/* Archive: prints coming up in the tray */}
        <section className="story" id="story">
          <div className="story__stack">
            {[1, 2, 3].map(n => (
              <img key={n} data-tilt className={`polaroid p${n}`} src={`/img/story-${n}.jpg`} alt={`Archive photo ${n} of the crew`} loading="lazy" />
            ))}
            <p className="story__tray mono">Youth group · Corona, Queens</p>
          </div>
          <div className="story__text">
            <p className="mono" data-scramble>( 05 ) Archive</p>
            <h2 className="display" data-split>Blessed looks <em className="serif">different.</em></h2>
            <p>Every piece starts with a verse or a word we actually live by. Ask anyone in the crew what theirs means and you&apos;ll get a story, not a sales pitch.</p>
            <a href={IG} target="_blank" rel="noopener noreferrer" className="link mono">More on Instagram →</a>
          </div>
        </section>

        {/* Find us: the home church */}
        <section className="visit" id="visit">
          <div className="visit__head">
            <p className="mono" data-scramble>( 06 ) Find us</p>
            <h2 className="display" data-split>Corona, Queens</h2>
            <p className="hand visit__note write">where it all started.</p>
          </div>
          <div className="visit__cols">
            <div className="visit__col">
              <p className="mono visit__label">Home church</p>
              <address className="visit__addr">
                {CHURCH.name}<br />{CHURCH.street}<br />{CHURCH.city}
              </address>
              <a href={MAPS} target="_blank" rel="noopener noreferrer" className="link mono">Directions →</a>
            </div>
            <div className="visit__col">
              <p className="mono visit__label">Instagram</p>
              <a href={IG} target="_blank" rel="noopener noreferrer" className="visit__ig" data-frame data-cursor="Follow">@blessed_brazilians</a>
              <p className="visit__small">Drops, fits and the youth group. DM us with any questions.</p>
            </div>
          </div>
        </section>
      </main>

      {/* Design panel: review tool while fonts and accent are being chosen. Shows only with ?design=1. */}
      <aside className="panel mono" data-panel>
        <button className="panel__toggle" aria-expanded="false">Design ✎</button>
        <div className="panel__body" hidden>
          <p className="panel__title">Fonts</p>
          <button data-set-fonts="4">4 · Revelação <small>Archivo Condensed + Instrument Serif + JetBrains Mono</small></button>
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
