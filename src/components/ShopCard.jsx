'use client';

import Image from 'next/image';
import { useEffect, useMemo, useState } from 'react';
import { useCart } from '@/components/CartProvider';
import { STUSH_SALE, money, salePrice } from '@/lib/stush-sale';
import { swatchStyle } from '@/lib/stush-colors';

const isColor = name => /colou?r/i.test(name || '');
const MAX_SWATCHES = 6;

export default function ShopCard({ product, priority = false }) {
  const { add } = useCart();
  const options = product.options || [];
  const colorOption = options.find(option => isColor(option.name));
  const sizeOptions = options.filter(option => !isColor(option.name));
  const [picked, setPicked] = useState(() => (colorOption && product.defaultColor ? { [colorOption.name]: product.defaultColor } : {}));
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    document.documentElement.classList.add('stush-sheet-open');
    return () => document.documentElement.classList.remove('stush-sheet-open');
  }, [open]);

  const variant = useMemo(() => {
    if (!options.length || product.variants.length === 1) return product.variants[0] || null;
    if (options.some(option => !picked[option.name])) return null;
    return product.variants.find(item => options.every((option, index) => item.options[index] === picked[option.name])) || null;
  }, [picked, product.variants, options]);

  const isAvailable = (name, value) => {
    const index = options.findIndex(option => option.name === name);
    return product.variants.some(item => item.available && item.options[index] === value
      && options.every((option, i) => i === index || !picked[option.name] || item.options[i] === picked[option.name]));
  };

  const pickedColor = colorOption ? picked[colorOption.name] : null;
  const colorPhoto = pickedColor && pickedColor !== product.defaultColor ? product.colorImages?.[pickedColor] : null;
  const cover = colorPhoto || product.cover;
  const price = variant?.price || product.price;

  const choose = (name, value) => setPicked(prev => ({ ...prev, [name]: value }));

  const addToBag = (chosen = variant) => {
    if (!chosen?.available) return;
    add({
      variantId: chosen.id,
      handle: product.handle,
      title: product.title,
      variantTitle: chosen.title,
      price: chosen.price,
      image: (colorOption && product.colorImages?.[picked[colorOption.name]]) || product.cover,
      quantity: 1,
    });
    setAdded(true);
    setOpen(false);
    window.setTimeout(() => setAdded(false), 1800);
  };

  // One tap on a size adds the piece when color is already chosen.
  const tapSize = (name, value) => {
    const next = { ...picked, [name]: value };
    setPicked(next);
    const match = product.variants.find(item => options.every((option, index) => item.options[index] === next[option.name]));
    if (match?.available) addToBag(match);
  };

  const href = `/products/${product.handle}`;
  const onSale = STUSH_SALE.active;
  const singleVariant = product.variants.length === 1;
  const missing = options.find(option => !picked[option.name]);

  return (
    <article className={`sf-card${product.hover && !colorPhoto ? ' sf-card--hover' : ''}${open ? ' is-open' : ''}`}>
      <div className="sf-card__media">
        <a href={href} className="sf-card__link" aria-label={product.title}>
          {cover && (
            <Image src={cover} alt={product.title} fill className="sf-card__img sf-card__img--a"
              sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw" priority={priority} />
          )}
          {product.hover && !colorPhoto && (
            <Image src={product.hover} alt="" aria-hidden="true" fill className="sf-card__img sf-card__img--b"
              sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 25vw" />
          )}
        </a>
        {!product.available && <span className="sf-card__flag">Sold out</span>}
        {product.available && onSale && <span className="sf-card__flag sf-card__flag--sale">−{STUSH_SALE.percentOff}%</span>}

        {product.available && (
          <button type="button" className={`sf-card__add${added ? ' is-added' : ''}`}
            onClick={() => (singleVariant ? addToBag(product.variants[0]) : setOpen(value => !value))}
            aria-expanded={singleVariant ? undefined : open} aria-label={open ? 'Close' : `Add ${product.title} to bag`}>
            {added ? 'Added ✓' : open ? '×' : '+ Add'}
          </button>
        )}

        {open && (
          <div className="sf-card__panel" role="dialog" aria-label={`Choose options for ${product.title}`}>
            <div className="sf-card__sheet-head">
              {cover && <span className="sf-card__sheet-img"><Image src={cover} alt="" fill sizes="64px" /></span>}
              <span><strong>{product.title}</strong><small>{onSale && <s>{money(price)}</s>} {money(onSale ? salePrice(price) : price)}</small></span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close">×</button>
            </div>
            {colorOption && colorOption.values.length > 1 && (
              <div className="sf-card__opt">
                <span>{colorOption.name}: <b>{picked[colorOption.name] || 'choose'}</b></span>
                <div className="sf-card__swatches">
                  {colorOption.values.map(value => {
                    const ok = isAvailable(colorOption.name, value);
                    return (
                      <button type="button" key={value} disabled={!ok} title={value} aria-label={value}
                        className={`sf-swatch${picked[colorOption.name] === value ? ' is-picked' : ''}`}
                        style={swatchStyle(value)} onClick={() => choose(colorOption.name, value)} />
                    );
                  })}
                </div>
              </div>
            )}
            {sizeOptions.map(option => (
              <div className="sf-card__opt" key={option.name}>
                <span>{option.name}{picked[option.name] ? <>: <b>{picked[option.name]}</b></> : ' — tap to add'}</span>
                <div>
                  {option.values.map(value => {
                    const ok = isAvailable(option.name, value);
                    return (
                      <button type="button" key={value} disabled={!ok}
                        className={picked[option.name] === value ? 'is-picked' : ''}
                        onClick={() => tapSize(option.name, value)}>
                        {value}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            {!sizeOptions.length && (
              <button type="button" className="sf-card__buy" disabled={!variant?.available} onClick={() => addToBag()}>
                {variant ? `Add to bag · ${money(salePrice(variant.price))}` : `Choose ${missing?.name?.toLowerCase() || 'option'}`}
              </button>
            )}
          </div>
        )}
      </div>

      <div className="sf-card__colors" aria-label={colorOption && colorOption.values.length > 1 ? 'Colors' : undefined}>
        {colorOption && colorOption.values.length > 1 && colorOption.values.slice(0, MAX_SWATCHES).map(value => (
            <button type="button" key={value} title={value} aria-label={value}
              className={`sf-swatch sf-swatch--sm${picked[colorOption.name] === value ? ' is-picked' : ''}`}
              style={swatchStyle(value)} onClick={() => choose(colorOption.name, value)} />
        ))}
        {colorOption && colorOption.values.length > MAX_SWATCHES && <small>+{colorOption.values.length - MAX_SWATCHES}</small>}
        {colorOption && colorOption.values.length === 1 && <small className="sf-card__one-color">{colorOption.values[0]}</small>}
      </div>

      <a href={href} className="sf-card__meta">
        <span className="sf-card__name">{product.title}</span>
        <span className="sf-card__price">
          {onSale && <s>{money(price)}</s>}
          <b>{money(onSale ? salePrice(price) : price)}</b>
        </span>
      </a>
    </article>
  );
}
