import { redirect } from 'next/navigation';
import { findModel } from './cabs';
import { quote, readTrip, tripQuery, validateTrip } from './fare';

// The checked trip, car and fare for /cabs/book and /cabs/review. Anything wrong in the address goes
// back to the search page, which says what to change.
export async function readCabRequest(searchParams) {
  const query = await searchParams;
  const trip = readTrip(query);
  const model = findModel(query.car);
  const fare = model && !Object.keys(validateTrip(trip)).length ? quote(trip, model) : null;
  if (!fare) redirect(`/cabs/search?${tripQuery(trip)}`);
  return { trip, model, fare };
}
