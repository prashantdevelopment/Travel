import CabFrame from '@/components/CabFrame';
import { Cars, CarsWait } from '@/components/CabPages';

export const metadata = { title: 'Choose your car', robots: { index: false } };

export default function SearchPage() {
  return <CabFrame wait={<CarsWait />}><Cars /></CabFrame>;
}
