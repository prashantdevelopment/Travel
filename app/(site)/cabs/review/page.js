import CabReview from '@/components/CabReview';
import { readCabRequest } from '@/lib/cabRequest';

export const metadata = { title: 'Check and book', robots: { index: false } };

export default async function Review({ searchParams }) {
  return <CabReview {...await readCabRequest(searchParams)} />;
}
