'use client';

import { useCart } from '@/components/CartProvider';
import { BagLines, BagSummary } from '@/components/CartDrawer';
import { STUSH_SALE } from '@/lib/stush-sale';

export default function BagPage({ canceled = false }) {
  const { lines, count, ready } = useCart();
  return (
    <section className="bag-page">
      <header className="bag-page__head">
        <span className="bag-page__kicker">{canceled ? 'Checkout paused — your bag is saved' : 'STUSH / Bag'}</span>
        <h1>Your bag{ready && count ? <small> {count} {count === 1 ? 'piece' : 'pieces'}</small> : null}</h1>
        {STUSH_SALE.active && <p className="bag-page__sale">{STUSH_SALE.name}: {STUSH_SALE.headline}. {STUSH_SALE.bogoLine}.</p>}
      </header>
      {!ready ? null : lines.length ? (
        <div className="bag-page__grid">
          <BagLines />
          <div className="bag-page__side"><BagSummary /><a href="/shop" className="bag-page__keep">Keep shopping</a></div>
        </div>
      ) : (
        <div className="bag-page__empty">
          <p>Nothing in your bag yet.</p>
          <a href="/shop" className="bag-page__cta">Shop the wardrobe</a>
        </div>
      )}
    </section>
  );
}
