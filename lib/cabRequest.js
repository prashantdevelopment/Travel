import { redirect } from 'next/navigation';
import { quote, readTrip, tripQuery, validateTrip } from './fare';
import { getSite } from './getSite';

// The checked trip, car and fare for /cabs/book and /cabs/review. Anything wrong in the address goes
// back to the search page, which says what to change.
export async function readCabRequest(searchParams) {
  const [site, query] = await Promise.all([getSite(), searchParams]);
  const trip = readTrip(site, query);
  const car = site.findCar(query.car);
  const fare = car && !Object.keys(validateTrip(site, trip)).length ? quote(site, trip, car) : null;
  if (!fare) redirect(`/cabs/search?${tripQuery(trip)}`);
  return { trip, car, fare };
}
