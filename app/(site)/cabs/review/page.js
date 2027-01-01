import CabFrame from '@/components/CabFrame';
import { Review, ReviewWait } from '@/components/CabPages';

export const metadata = { title: 'Check and book', robots: { index: false } };

export default function ReviewPage() {
  return <CabFrame wait={<ReviewWait />}><Review /></CabFrame>;
}
