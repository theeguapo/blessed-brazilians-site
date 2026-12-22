import Motion from '@/components/Motion';
import Tray from '@/components/Tray';
import DryingLine from '@/components/DryingLine';
import Room from '@/components/Room';
import ContactSheet, { type Frame } from '@/components/ContactSheet';
import SignupForm from '@/components/SignupForm';
import ProductCard from '@/components/ProductCard';
import Link from 'next/link';
import { getAllProducts, getFeatured } from '@/lib/products';
import { sized } from '@/lib/img';

// Re-fetch products from Wix at most every 5 minutes.
export const revalidate = 300;

// Drop date is a GUESS until confirmed.
const DROP_AT = '2027-01-17T19:00:00-05:00';

const words = (text: string) => text.split(' ').map((w, i) => <span key={i}><span className="w">{w}</span>{' '}</span>);

/* Lookbook frames on the contact sheet. Photos live in public/img: replace a file with the same name to swap it. */
const LOOKS = [
  { img: 'look-1', name: 'The varsity, 8:12 AM' },
  { img: 'look-2', name: 'Hoodie, before the rooftop' },
  { img: 'look-3', name: 'The steps' },
  { img: 'look-4', name: 'Beanie, 7 train' },
  { img: 'look-5', name: 'After service' },
];

/* A 36-exposure roll: every piece in the shop, second photos to fill it up, lookbook shots mixed in. */
async function getRoll(): Promise<Frame[]> {
  const [{ items }, { items: picks }] = await Promise.all([getAllProducts(), getFeatured(8)]);
  const picked = new Set(picks.slice(0, 4).map(p => p.id));
  const small = (u: string) => sized(u, 480, 600);
  const main: Frame[] = items.map(p => ({ id: p.id, img: small(p.image), name: p.name, meta: p.price, href: `/product/${p.slug}`, pick: picked.has(p.id) }));
  const extra: Frame[] = items.filter(p => p.altImage).map(p => ({ id: `${p.id}-b`, img: small(p.altImage!), name: p.name, meta: p.price, href: `/product/${p.slug}` }));
  const roll = [...main, ...extra].filter(f => f.img);
  LOOKS.forEach((l, i) => roll.splice(1 + i * 7, 0, { id: l.img, img: `/img/${l.img}.jpg`, name: l.name }));
  const n = Math.min(36, Math.floor(roll.length / 6) * 6);
  return roll.slice(0, n);
}

export default async function Home() {
  const [{ items, source }, roll] = await Promise.all([getFeatured(8), getRoll()]);

  return (
    <>
      <Motion />
      <main id="top">
        {/* 1. A print in the tray, under the safelight */}
        <section className="hero" data-tone="red">
          <div className="hero__pin">
            <Tray photo="/img/hero.jpg" title={['CAPÍTULO 01']} titleTall={['CAPÍTULO', '01']} note="domingo. Jo 1:5" />
            <h1 className="hero__h1 display">Capítulo 01</h1>
            <div className="hero__foot">
              <p><span className="only-fine">Stir the tray. Click for the white light.</span><span className="only-touch">Stir with your finger. Tap for the white light.</span></p>
              <p>Out January 17</p>
            </div>
          </div>
        </section>

        {/* 2. Products, straight away */}
        <DryingLine items={items} />

        {/* 3. Red room, lamp out, light in */}
        <Room>
          <div className="room__open">
            <h2 className="room__word display" aria-label="Revelar">Revelar</h2>
            <p className="room__def1"><i>Portuguese, verb.</i> To develop film. To reveal what was there all along.</p>
          </div>
          <p className="room__story">
            {words('It started as a youth group in Corona, Queens. Brazilian families, borrowed basements, too many friends in one car. It still is. The clothes just got better.')}
          </p>
          <p className="room__line hand">a luz entra.</p>
        </Room>

        {/* 4. White paper: the drop */}
        <section className="drop" id="drop" data-tone="paper">
          <h2 className="drop__h2 display" aria-label="Domingo">Domingo</h2>
          <div className="drop__cover"><img src="/img/drop-cover.jpg" alt="Capítulo 01 drop cover" /></div>
          <div className="drop__info">
            <p className="drop__copy">Capítulo 01. Five looks shot on a Sunday, from the church steps to the 7 train. Heavyweight cotton, made to be worn in.</p>
            <div className="countdown">
              <p>Opens in</p>
              <div className="countdown__nums display" data-drop={DROP_AT}>
                {[['d', 'days'], ['h', 'hours'], ['m', 'min'], ['s', 'sec']].map(([u, label]) => (
                  <span key={u}><b data-u={u}>00</b><i>{label}</i></span>
                ))}
              </div>
            </div>
            <SignupForm id="email-drop" label="Get in one hour early" thanks="you&apos;re on the list." />
          </div>
        </section>

        {/* 5. The whole roll on the light table */}
        <section className="roll" id="sheet" data-tone="paper">
          <div className="roll__head">
            <h2 className="display" data-split>Rolo 01</h2>
            <p>Every piece we have, as negatives. The loupe shows you the real thing. Red pencil marks the ones we&apos;d print first.</p>
          </div>
          <ContactSheet frames={roll} />
        </section>

        {/* 6. The prints we picked */}
        <section className="shop" id="shop" data-tone="paper">
          <div className="shop__head">
            <h2 className="display" data-split>A loja</h2>
            <Link className="link" href="/shop">All pieces</Link>
          </div>
          {source === 'sample' && <p className="sample-note">Sample products. Live Wix products appear once the store is connected.</p>}
          <div className="grid">
            {items.map(p => <ProductCard key={p.id} p={p} />)}
          </div>
        </section>

        {/* 7. Archive */}
        <section className="story" id="story" data-tone="paper">
          <div className="story__stack">
            {[1, 2, 3].map(n => (
              <div key={n} className={`print-card p${n}`}><span><img src={`/img/story-${n}.jpg`} alt="" loading="lazy" /></span></div>
            ))}
          </div>
          <div className="story__text">
            <h2 className="display" data-split>Blessed looks different</h2>
            <p>No slogans on the front. The meaning is in the names, the tags and the people wearing it. Ask someone in the crew what their piece means and you&apos;ll get a story.</p>
            <p className="hand story__note write">every piece funds the next trip.</p>
          </div>
        </section>
      </main>
    </>
  );
}
