// One page for every route from the tricity: /cabs/zirakpur-to-delhi. Made from the owner's cities, cars and
// rates, so a new city has its page at once.
import { TRICITY } from './catalog.js';
import { priceFor } from './fare.js';
import { rupees } from './format.js';

const start = 'zirakpur-to-';
export const routeHref = (cityId) => `/cabs/${start}${cityId}`;
export const routeCity = (site, slug) => (slug.startsWith(start) ? site.awayCities.find((c) => c.id === slug.slice(start.length)) : undefined);

// A short route is back the same day, a longer one the next.
export const routeDays = (km) => (km <= 150 ? 1 : 2);
export const routeFares = (site, { km }) => site.carsBySize.map((car) => ({ car, oneWay: priceFor(site, km, false, 1, car).total, roundTrip: priceFor(site, km, true, routeDays(km), car).total }));

const list = (words) => words.join(', ').replace(/, ([^,]*)$/, ' or $1');
export const pickupTowns = (site) => list(site.cities.filter((c) => c.group === TRICITY).map((c) => c.name));
export const distance = ({ km, hours }) => `about ${km} km by road${hours ? `, around ${hours} hours of driving` : ''}`;

// What people ask about a route. Each answer makes sense alone, because search engines and AI quote one at a
// time. Demo fares stay out: somebody could quote them as real.
export function routeQuestions(site, city) {
  const { settings } = site;
  const { name, km } = city;
  const fares = routeFares(site, city).sort((a, b) => a.oneWay - b.oneWay);
  const [low, high] = [fares[0], fares.at(-1)];
  return [
    { q: `How far is ${name} from Zirakpur?`, a: `${name} is ${distance(city)} from Zirakpur. Traffic and weather can make it longer.` },
    { q: `What is the taxi fare from Zirakpur to ${name}?`, a: `${settings.demo ? '' : `One way starts at ${rupees(low.oneWay)} in a ${low.car.name}${high === low ? '' : ` and goes up to ${rupees(high.oneWay)} in a ${high.car.name}`}. `}We multiply the distance by the rate of the car and add a driver allowance for each day. You know the final fare before you confirm.` },
    { q: `Can I book a one way taxi to ${name}?`, a: `Yes. One way to ${name} is billed for ${Math.max(km, settings.minKm)} km, and you do not pay for an empty return.` },
    { q: 'What is not included in the fare?', a: 'Tolls, parking and state entry tax are paid on the way.' },
    { q: 'Where do you pick up?', a: `From your door in ${pickupTowns(site)}. The fare to ${name} is the same from all of them.` },
  ];
}
