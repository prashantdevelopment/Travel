import BookingDetails from '@/components/BookingDetails';
import { PageTop } from '@/components/ui';
import { readCabRequest } from '@/lib/cabRequest';
import { tripQuery } from '@/lib/fare';

export const metadata = { title: 'Your details', robots: { index: false } };

export default async function Book({ searchParams }) {
  const request = await readCabRequest(searchParams);
  return (
    <>
      <PageTop title="Your details" text="We use these only to confirm this trip with you." trail={[['Cars', `/cabs/search?${tripQuery(request.trip)}`], ['Your details']]} />
      <BookingDetails {...request} />
    </>
  );
}
