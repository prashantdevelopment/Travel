'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDraft } from '@/lib/draft';
import { tripQuery } from '@/lib/fare';
import { rupees } from '@/lib/format';
import { cabGroups, emptyDetails, validateDetails } from '@/lib/request';
import ReviewPage from './ReviewPage';
import { useSite } from './SiteContent';
import { PageTop } from './ui';

export default function CabReview({ trip, car, fare }) {
  const router = useRouter();
  const site = useSite();
  const [details, , ready] = useDraft('details', emptyDetails);
  const key = tripQuery(trip, car.id);
  const cars = `/cabs/search?${tripQuery(trip)}`;
  const back = `/cabs/book?${key}`;
  // Opened without filling the form for this trip: ask for the details first.
  const complete = details.tripKey === key && !Object.keys(validateDetails(details, car.seats)).length;

  useEffect(() => {
    if (ready && !complete) router.replace(back);
  }, [ready, complete, back, router]);

  if (!complete) return <PageTop narrow title="Check and book" />;
  const name = details.name.trim();
  return (
    <ReviewPage
      title={`Check and book, ${name.split(' ')[0]}`}
      text="We check the car for your date and call you to confirm the fare."
      trail={[['Cars', cars], ['Review']]}
      request={{ heading: 'New cab booking', booking: true, name, groups: cabGroups(site, trip, car, fare, details), body: { ref: details.ref, kind: 'cab', trip, car: car.id, details } }}
      changes={[cars, cars, back]}
      price={rupees(fare.total)}
    />
  );
}
