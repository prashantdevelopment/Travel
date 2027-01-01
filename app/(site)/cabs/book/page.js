import CabFrame from '@/components/CabFrame';
import { Details, DetailsWait } from '@/components/CabPages';

export const metadata = { title: 'Your details', robots: { index: false } };

export default function BookPage() {
  return <CabFrame wait={<DetailsWait />}><Details /></CabFrame>;
}
