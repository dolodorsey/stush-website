import { getProductByHandle, plainDescription } from '@/lib/shopify';
import { redirect } from 'next/navigation';
import ProductInteractive from '@/components/ProductInteractive';
import { coverColor, stushName } from '@/lib/stush-catalog';
import { getCommerceLeadImage } from '@/lib/stush-merchandising';

export const dynamic = 'force-dynamic';

const SITE_URL = 'https://stushusa.com';

function productMetadataTitle(product) {
  const cleaned = stushName(product);
  return cleaned ? `${cleaned} — STUSH` : 'STUSH — Dressed for the Room';
}

// Supplier descriptions repeat the old product title; show the STUSH name.
function describe(product) {
  const html = product.body_html || '';
  const name = stushName(product);
  const old = String(product.title || '').trim();
  if (!old || old === name) return html;
  return html.split(old).join(name);
}

export async function generateMetadata({ params }) {
  const product = await getProductByHandle(params.handle);
  if (!product) return {
    title: 'STUSH — Dressed for the Room',
    description: 'Shop the current STUSH collection.',
  };

  const title = productMetadataTitle(product);
  const description = plainDescription(describe(product), 160);
  const url = `${SITE_URL}/products/${product.handle}`;
  const image = product.image?.src || product.images?.[0]?.src;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: 'STUSH',
      type: 'website',
      ...(image ? { images: [{ url: image, alt: stushName(product) }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export default async function ProductPage({ params }) {
  const product = await getProductByHandle(params.handle);

  // Campaign links can outlive Shopify handles. Keep the customer inside the
  // brand instead of dropping them on a dead PDP.
  if (!product) redirect('/collections/stush#all');

  return (
    <ProductInteractive
      product={product}
      displayTitle={stushName(product)}
      initialColor={coverColor(product, getCommerceLeadImage(product))}
      descriptionHtml={describe(product)}
    />
  );
}
