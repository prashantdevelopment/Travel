import Booker from '@/components/Booker';
import CarList from '@/components/CarList';
import TripBar from '@/components/TripBar';
import { AskButton, DemoTag } from '@/components/contact';
import { PageTop } from '@/components/ui';
import { longDate, shortDate } from '@/lib/dates';
import { quoteAll, readTrip, tripQuery, validateTrip } from '@/lib/fare';
import { getSite } from '@/lib/getSite';
import { buildMessage, filled, routeName } from '@/lib/request';

export const metadata = { title: 'Choose your car', robots: { index: false } };

export default async function Search({ searchParams }) {
  const site = await getSite();
  const trip = readTrip(site, await searchParams);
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
