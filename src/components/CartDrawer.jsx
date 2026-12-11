'use client';

import Image from 'next/image';
import { useState } from 'react';
import { startCheckout, useCart } from '@/components/CartProvider';
import { STUSH_SALE, money, salePrice } from '@/lib/stush-sale';

export function BagLines({ compact = false }) {
  const { lines, setQuantity, remove, lastAdded } = useCart();
  return (
    <ul className={`bag-lines${compact ? ' bag-lines--compact' : ''}`}>
      {lines.map(line => (
        <li key={line.variantId} className={`bag-line${lastAdded === String(line.variantId) ? ' is-new' : ''}`}>
          <a href={`/products/${line.handle}`} className="bag-line__img">
            {line.image && <Image src={line.image} alt="" fill sizes="96px" />}
          </a>
          <div className="bag-line__body">
            <a href={`/products/${line.handle}`} className="bag-line__name">{line.title}</a>
            {line.variantTitle && line.variantTitle !== 'Default Title' && <span className="bag-line__variant">{line.variantTitle}</span>}
            <span className="bag-line__price">
              {STUSH_SALE.active && <s>{money(line.price)}</s>}
              {money(salePrice(line.price))}
            </span>
            <div className="bag-line__qty">
              <button type="button" onClick={() => setQuantity(line.variantId, line.quantity - 1)} aria-label={`One less ${line.title}`}>−</button>
              <span aria-live="polite">{line.quantity}</span>
              <button type="button" onClick={() => setQuantity(line.variantId, line.quantity + 1)} aria-label={`One more ${line.title}`}>+</button>
              <button type="button" className="bag-line__remove" onClick={() => remove(line.variantId)}>Remove</button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function BagSummary() {
  const { lines, totals } = useCart();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const checkout = async () => {
    setBusy(true);
    setError('');
    try {
      window.location.assign(await startCheckout(lines));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const needsOneMore = STUSH_SALE.active && totals.units % 2 === 1;

  return (
    <div className="bag-summary">
      {STUSH_SALE.active && (
        <p className={`bag-summary__nudge${needsOneMore ? '' : ' is-done'}`}>
          {needsOneMore ? 'Add one more piece — buy one, get one 50% off.' : 'Buy one, get one 50% off applies at checkout.'}
        </p>
      )}
      <dl>
        <div><dt>Subtotal</dt><dd>{money(totals.original)}</dd></div>
        {totals.sale > 0 && <div className="is-save"><dt>{STUSH_SALE.name} · {STUSH_SALE.percentOff}% off</dt><dd>−{money(totals.sale)}</dd></div>}
        {totals.bogo > 0 && <div className="is-save"><dt>Buy one, get one 50% off</dt><dd>−{money(totals.bogo)}</dd></div>}
        {totals.bogoAtCheckout && <div className="is-save"><dt>Buy one, get one 50% off</dt><dd>At checkout</dd></div>}
        <div className="bag-summary__total"><dt>{totals.bogoAtCheckout ? 'You pay at most' : 'Estimated total'}</dt><dd>{money(totals.total)}</dd></div>
      </dl>
      <button type="button" className="bag-summary__checkout" onClick={checkout} disabled={busy || !lines.length}>
        {busy ? 'Opening secure checkout…' : `Checkout · ${money(totals.total)}`}
      </button>
      {error && <p className="bag-summary__error" role="alert">{error}</p>}
      <p className="bag-summary__fine">Discounts apply automatically at checkout. Free US shipping on $70+. Shop Pay · PayPal · Venmo · Cards.</p>
    </div>
  );
}

export default function CartDrawer() {
  const { open, setOpen, lines, count } = useCart();
  return (
    <div className={`bag-drawer${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <button type="button" className="bag-drawer__scrim" aria-label="Close bag" tabIndex={open ? 0 : -1} onClick={() => setOpen(false)} />
      <aside className="bag-drawer__panel" role="dialog" aria-modal="true" aria-label="Your bag">
        <header className="bag-drawer__head">
          <strong>Your bag <small>{count}</small></strong>
          <button type="button" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>Close</button>
        </header>
        {lines.length ? (
          <>
            <div className="bag-drawer__scroll"><BagLines compact /></div>
            <BagSummary />
            <button type="button" className="bag-drawer__keep" onClick={() => setOpen(false)} tabIndex={open ? 0 : -1}>Keep shopping</button>
          </>
        ) : (
          <div className="bag-drawer__empty">
            <p>Your bag is empty.</p>
            {STUSH_SALE.active && <p className="bag-drawer__sale">{STUSH_SALE.name}: {STUSH_SALE.headline}. {STUSH_SALE.bogoLine}.</p>}
            <a href="/shop" onClick={() => setOpen(false)}>Shop the wardrobe</a>
          </div>
        )}
      </aside>
    </div>
  );
}

export function BagButton({ className = 'nav__link nav__link--bag' }) {
  const { count, setOpen, ready } = useCart();
  return (
    <button type="button" className={`${className} bag-button`} onClick={() => setOpen(true)} aria-label={`Open bag, ${count} item${count === 1 ? '' : 's'}`}>
      Bag{ready && count > 0 && <span className="bag-button__count">{count}</span>}
    </button>
  );
}
