'use client';

import Image from 'next/image';
import { useMemo, useRef, useState } from 'react';
import { getCommerceGalleryImages } from '@/lib/stush-merchandising';
import { startCheckout, useCart } from '@/components/CartProvider';
import { STUSH_SALE, money, salePrice } from '@/lib/stush-sale';
import { swatchStyle } from '@/lib/stush-colors';

// PDP (2026-12-11): everything needed to buy sits at the top — name, sale
// price, color, size, Add to bag. Story copy moves below the purchase block.
const isColor = name => /colou?r/i.test(name || '');

export default function ProductInteractive({ product, displayTitle, initialColor, descriptionHtml }) {
  const { add } = useCart();
  const title = displayTitle || product.title;
  const variants = product.variants || [];
  const optionNames = (product.options || []).filter(option => option.name !== 'Title');
  const colorIdx = optionNames.findIndex(option => isColor(option.name));
  // Open on the color the shop card showed, so the page matches what was tapped.
  const firstAvailable = (initialColor && colorIdx >= 0
    && variants.find(variant => variant.available !== false && variant[`option${colorIdx + 1}`] === initialColor))
    || variants.find(variant => variant.available !== false) || variants[0];
  const images = useMemo(() => getCommerceGalleryImages(product), [product]);
  const sizeRef = useRef(null);

  const [selected, setSelected] = useState(() => {
    const initial = {};
    optionNames.forEach((option, index) => {
      // Preselect color (what the photo shows) and any one-value option.
      // Size is always the customer's choice.
      if (isColor(option.name) || option.values.length === 1) {
        initial[option.name] = firstAvailable?.[`option${index + 1}`] || option.values[0];
      }
    });
    return initial;
  });

  const imageIndexFor = variant => {
    const imageId = variant?.image_id || variant?.featured_image?.id;
    const imageSrc = variant?.featured_image?.src;
    return images.findIndex(image =>
      (imageId && String(image.id) === String(imageId)) ||
      (imageSrc && (image.src === imageSrc || image.url === imageSrc)));
  };

  const [mainImgIdx, setMainImgIdx] = useState(() => Math.max(0, imageIndexFor(firstAvailable)));
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const mainImg = images[mainImgIdx] || images[0];
  const mainImgSrc = mainImg?.src || mainImg?.url;
  const missing = optionNames.find(option => !selected[option.name]);
  const currentVariant = useMemo(() => {
    if (!variants.length) return null;
    if (!optionNames.length) return variants[0];
    if (missing) return null;
    return variants.find(variant => optionNames.every((option, index) => variant[`option${index + 1}`] === selected[option.name])) || null;
  }, [selected, variants, optionNames, missing]);

  const shownPrice = currentVariant?.price || firstAvailable?.price;
  const inStock = variants.some(variant => variant.available !== false);
  const variantOk = currentVariant ? currentVariant.available !== false : true;

  const isAvailable = (name, value) => {
    const index = optionNames.findIndex(option => option.name === name);
    return variants.some(variant => variant.available !== false && variant[`option${index + 1}`] === value
      && optionNames.every((option, i) => i === index || !selected[option.name] || isColor(name) || variant[`option${i + 1}`] === selected[option.name]));
  };

  const selectOption = (name, value) => {
    const next = { ...selected, [name]: value };
    // Switching color can strand a size that color doesn't come in.
    if (isColor(name)) {
      optionNames.forEach((option, index) => {
        if (isColor(option.name) || !next[option.name]) return;
        const colorIndex = optionNames.findIndex(item => isColor(item.name));
        const exists = variants.some(variant => variant.available !== false
          && variant[`option${colorIndex + 1}`] === value && variant[`option${index + 1}`] === next[option.name]);
        if (!exists) delete next[option.name];
      });
    }
    setSelected(next);
    setError('');
    if (isColor(name)) {
      const colorIndex = optionNames.findIndex(item => isColor(item.name));
      const match = variants.find(variant => variant[`option${colorIndex + 1}`] === value);
      const index = imageIndexFor(match);
      if (index >= 0) setMainImgIdx(index);
    }
  };

  const lineFor = variant => {
    const imageId = variant.image_id || variant.featured_image?.id;
    const own = imageId && (product.images || []).find(image => String(image.id) === String(imageId));
    return {
      variantId: variant.id,
      handle: product.handle,
      title,
      variantTitle: variant.title,
      price: variant.price,
      image: own?.src || variant.featured_image?.src || mainImgSrc || images[0]?.src || null,
      quantity: 1,
    };
  };

  const needChoice = () => {
    if (currentVariant) return false;
    setError(`Choose a ${missing?.name?.toLowerCase() || 'size'}.`);
    sizeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return true;
  };

  const addToBag = () => {
    if (needChoice() || !variantOk) return;
    add(lineFor(currentVariant));
    setStatus('Added to your bag.');
    window.setTimeout(() => setStatus(''), 2400);
  };

  const buyNow = async () => {
    if (needChoice() || !variantOk) return;
    setBusy(true);
    setError('');
    try {
      window.location.assign(await startCheckout([lineFor(currentVariant)]));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  const ctaLabel = !inStock ? 'Sold out'
    : !variantOk ? 'Unavailable in this option'
    : currentVariant ? `Add to bag · ${money(STUSH_SALE.active ? salePrice(currentVariant.price) : currentVariant.price)}`
    : `Choose ${missing?.name?.toLowerCase() || 'size'}`;

  return (
    <div className="pdp pdp--v3">
      <div className="pdp__gallery">
        {mainImgSrc ? (
          <div className="pdp__main">
            <Image src={mainImgSrc} alt={mainImg.alt || title} className="pdp__img pdp__img--main" fill
              sizes="(max-width: 900px) 100vw, 58vw" priority style={{ objectFit: 'contain' }} />
          </div>
        ) : <div className="pdp__main" />}
        {images.length > 1 && (
          <div className="pdp__thumb-grid">
            {images.slice(0, 16).map((img, index) => (
              <button key={img.id || index} type="button" onClick={() => setMainImgIdx(index)}
                aria-label={`Show image ${index + 1}`} aria-pressed={index === mainImgIdx}
                className={`pdp__thumb${index === mainImgIdx ? ' pdp__thumb--active' : ''}`}>
                <Image src={img.src || img.url} alt="" fill sizes="96px" style={{ objectFit: 'contain', padding: 4 }} />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="pdp__info">
        <div className="pdp__buy">
          <div className="pdp__head">
            <span className="pdp__type">{product.product_type || 'STUSH'}{STUSH_SALE.active && <em className="pdp__sale-tag">{STUSH_SALE.name} −{STUSH_SALE.percentOff}%</em>}</span>
            <h1 className="pdp__title">{title}</h1>
            <div className="pdp__pricing">
              {STUSH_SALE.active ? (
                <>
                  <span className="pdp__price">{money(salePrice(shownPrice))}</span>
                  <s className="pdp__compare">{money(shownPrice)}</s>
                </>
              ) : <span className="pdp__price">{money(shownPrice)}</span>}
            </div>
            {STUSH_SALE.active && <p className="pdp__bogo">{STUSH_SALE.bogoExact ? 'Buy one, get one 50% off — on top of the 25%. Applied at checkout.' : 'Buy one, get one 50% off. Applied automatically at checkout.'}</p>}
          </div>

          {optionNames.map(option => {
            const color = isColor(option.name);
            return (
              <div className="pdp__variants" key={option.name} data-option-name={option.name.toLowerCase()} ref={color ? undefined : sizeRef}>
                <span className="pdp__var-label">{option.name}: <em>{selected[option.name] || (color ? '' : 'choose')}</em></span>
                <div className={`pdp__var-options${color ? ' pdp__var-options--swatches' : ''}`}>
                  {option.values.map(value => {
                    const isSelected = selected[option.name] === value;
                    const ok = isAvailable(option.name, value);
                    return color ? (
                      <button key={value} type="button" title={value} aria-label={value} aria-pressed={isSelected}
                        disabled={!ok} className="pdp__swatch" style={swatchStyle(value)}
                        onClick={() => selectOption(option.name, value)} />
                    ) : (
                      <button key={value} type="button" onClick={() => selectOption(option.name, value)}
                        className="pdp__var-opt" data-option-value={value} aria-pressed={isSelected} disabled={!ok}>
                        {value}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}

          <div className="pdp__cta">
            <button type="button" onClick={addToBag} className="pdp__add" disabled={!inStock || !variantOk}>{ctaLabel}</button>
            <button type="button" onClick={buyNow} className="pdp__now" disabled={busy || !inStock || !variantOk}>{busy ? 'Opening checkout…' : 'Buy now'}</button>
          </div>
          <p className="pdp__status" role="status">{error || status}</p>
          <div className="pdp__assurance" aria-label="Purchase assurances"><span>Free US shipping on $70+</span><span>Shop Pay · PayPal · Venmo · Cards</span><span>Limited runs</span></div>
        </div>

        {descriptionHtml && <div className="pdp__description" dangerouslySetInnerHTML={{ __html: descriptionHtml }} />}

        <section className="pdp__story" aria-label="STUSH piece story">
          <span className="eyebrow">The Piece / Three Readings</span>
          <div className="pdp__story-grid">
            <article><b>01</b><h3>THE ROOM</h3><p>STUSH starts with presence: how a piece reads before the conversation begins and how it holds its own once the room fills.</p></article>
            <article><b>02</b><h3>THE CUT</h3><p>The garment is judged as silhouette first — proportion, line and how the shape changes when the body moves through space.</p></article>
            <article><b>03</b><h3>THE HOUSE</h3><p>The final filter is whether it belongs to the wider STUSH wardrobe without looking like a uniform or a repeat.</p></article>
          </div>
        </section>
      </div>

      {inStock && (
        <div className="pdp__dock" aria-hidden="false">
          <span>{selected[optionNames.find(o => !isColor(o.name))?.name] ? `${title} · ${Object.values(selected).join(' / ')}` : title}</span>
          <button type="button" onClick={addToBag} disabled={!variantOk}>{currentVariant ? `Add · ${money(STUSH_SALE.active ? salePrice(currentVariant.price) : currentVariant.price)}` : 'Choose size'}</button>
        </div>
      )}
    </div>
  );
}
