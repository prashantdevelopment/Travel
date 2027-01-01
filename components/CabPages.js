'use client';

// The three cab pages that follow the address bar: cars, details and review. They are finished ahead of
// time and the trip is read and priced here, in the browser, so a search costs the server almost nothing.
// The server works the fare out again on every booking (lib/incoming.js).
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { longDate, shortDate } from '@/lib/dates';
import { quote, quoteAll, readTrip, tripQuery, validateTrip } from '@/lib/fare';
import { buildMessage, filled, routeName } from '@/lib/request';
import { useAddress } from '@/lib/useAddress';
import Booker from './Booker';
import BookingDetails from './BookingDetails';
import CabReview from './CabReview';
import CarList from './CarList';
import { AskButton, DemoTag } from './contact';
import { useSite } from './SiteContent';
import TripBar from './TripBar';
import { PageTop } from './ui';

// What shows for a moment when one of these pages is opened directly.
export const CarsWait = () => (
  <>
    <div className="trip-bar on-dark"><div className="wrap" /></div>
    <div className="wait"><PageTop title="Choose your car" /></div>
  </>
);
export const DetailsWait = () => <div className="wait"><PageTop title="Your details" text="We use these only to confirm this trip with you." trail={[['Cars', '/cabs'], ['Your details']]} /></div>;
export const ReviewWait = () => <div className="wait"><PageTop narrow title="Check and book" /></div>;

export function Cars() {
  const site = useSite();
  const trip = readTrip(site, useAddress());
  const errors = validateTrip(site, trip);
  const key = tripQuery(trip); // a new search starts these parts afresh

  if (Object.keys(errors).length) {
    return (
      <>
        <PageTop title="Search cabs" text="Something in this search needs a change. Check the route and dates." trail={[['Cabs', '/cabs'], ['Search']]} />
        <section className="sec"><div className="wrap"><Booker key={key} flat start={trip} startErrors={errors} /></div></section>
      </>
    );
  }

  const name = routeName(site, trip);
  const roundTrip = trip.trip === 'round-trip';
  const when = roundTrip ? `${shortDate(trip.date)} to ${shortDate(trip.returnDate)}, round trip` : `${shortDate(trip.date)}, one way`;
  const options = quoteAll(site, trip);

  return (
    <>
      <TripBar key={key} name={name} when={when} trip={trip} />
      {options ? (
        <>
          <PageTop title="Choose your car" text={<>{options[0].fare.km} km{roundTrip && ' each way'}. Tolls, parking and state tax are extra. <DemoTag /></>} />
          <section className="sec"><div className="wrap"><CarList key={key} trip={trip} options={options} /></div></section>
        </>
      ) : (
        <>
          <PageTop narrow title={name} />
          <section className="sec"><div className="wrap narrow"><div className="empty">
            <h2>We price this route by hand</h2><p>Send it to us and we reply with the car and the fare.</p>
            <AskButton className="btn btn-y" message={buildMessage('Please share the fare', '', [['Trip', filled([['Route', name], ['Type', roundTrip ? 'Round trip' : 'One way'], ['Leaving', longDate(trip.date)], ['Coming back', roundTrip && longDate(trip.returnDate)]])]])}>Ask the fare</AskButton>
          </div></div></section>
        </>
      )}
    </>
  );
}

// The checked trip, car and fare. Anything wrong in the address goes back to the search page, which says
// what to change; until then this is null.
function useCabRequest() {
  const router = useRouter();
  const site = useSite();
  const query = useAddress();
  const trip = readTrip(site, query);
  const car = site.findCar(query.car);
  const fare = car && !Object.keys(validateTrip(site, trip)).length ? quote(site, trip, car) : null;
  const back = fare ? '' : `/cabs/search?${tripQuery(trip)}`;
  useEffect(() => {
    if (back) router.replace(back);
  }, [back, router]);
  return fare && { trip, car, fare };
}

export function Details() {
  const request = useCabRequest();
  if (!request) return <DetailsWait />;
  return (
    <>
      <PageTop title="Your details" text="We use these only to confirm this trip with you." trail={[['Cars', `/cabs/search?${tripQuery(request.trip)}`], ['Your details']]} />
      <BookingDetails {...request} />
    </>
  );
}

export function Review() {
  const request = useCabRequest();
  return request ? <CabReview {...request} /> : <ReviewWait />;
}
