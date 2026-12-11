import BagPage from '@/components/BagPage';

export const metadata = { title: 'Bag — STUSH' };

export default async function CartPage({ searchParams }) {
  const params = await searchParams;
  return <BagPage canceled={params?.checkout === 'canceled'} />;
}
