import { STUSH_SALE } from '@/lib/stush-sale';

// Sits BELOW the homepage film (the film itself stays untouched and wordless).
export default function SaleBand({ compact = false }) {
  if (!STUSH_SALE.active) return null;
  return (
    <section className={`sale-band${compact ? ' sale-band--compact' : ''}`} aria-label={STUSH_SALE.name}>
      <span className="sale-band__kicker">{STUSH_SALE.name} · Now live</span>
      <strong className="sale-band__main"><em>{STUSH_SALE.percentOff}% off</em> everything</strong>
      <span className="sale-band__plus">+</span>
      <strong className="sale-band__bogo">Buy one, get one <em>{STUSH_SALE.bogoPercentOff}% off</em></strong>
      <span className="sale-band__fine">{STUSH_SALE.bogoExact ? 'Stacks. ' : ''}No code — applied automatically at checkout.</span>
      {!compact && <a href="/shop" className="sale-band__cta">Shop the sale</a>}
    </section>
  );
}
