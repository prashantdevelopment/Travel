// The website's content with the lookups the pages need. Pure: the server builds it from the database, the
// browser builds the same one from what the server sent, so both work out the same fares.
import { business, telLink, whatsappLink } from './business.js';
import { todayISO } from './dates.js';

// The start zone: every city in this group shares one set of distances.
export const TRICITY = 'Chandigarh tricity';

export const categories = [
  { id: 'sedan', name: 'Sedan', text: 'Up to 4 people with luggage' },
  { id: 'suv', name: 'SUV and MUV', text: 'Families of 6 or 7, long hill drives' },
  { id: 'tempo', name: 'Tempo Traveller', text: 'Groups of up to 12' },
];

export const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// An offer counts only while it is lower than the usual price and its last day is not over.
export const onOffer = (p, today = todayISO()) => p.offerPrice > 0 && p.offerPrice < p.price && p.offerUntil >= today;
export const priceOf = (p, today) => (onOffer(p, today) ? p.offerPrice : p.price);
export const packageDays = (p) => parseInt(p.stay, 10) || 3;

const byId = (list) => (id) => list.find((x) => x.id === id);

export function makeCatalog(content) {
  // Hidden items do not exist for the website.
  const shown = Object.fromEntries(Object.entries(content).map(([name, value]) => [name, Array.isArray(value) ? value.filter((x) => !x.hidden) : value]));
  const { cities, pairs, cars, packages, places, pages, settings } = shown;
  const findCity = byId(cities);
  const isAway = (city) => city.group !== TRICITY;
  const carsBySize = [...cars].sort((a, b) => a.seats - b.seats || a.perKm - b.perKm);
  const whatsapp = `91${settings.whatsapp}`;
  const office = encodeURIComponent(settings.address);

  // Road km between two city ids, or null when we have no figure (same zone, unknown city or pair).
  function distanceKm(fromId, toId) {
    const ends = [findCity(fromId), findCity(toId)];
    if (!ends[0] || !ends[1]) return null;
    const away = ends.filter(isAway);
    if (away.length === 1) return away[0].km || null;
    return pairs.find(({ a, b }) => (a === fromId && b === toId) || (a === toId && b === fromId))?.km ?? null;
  }

  return {
    ...shown,
    findCity,
    cityName: (id) => findCity(id)?.name ?? 'Unknown city',
    distanceKm,
    awayCities: cities.filter(isAway),
    popularCities: cities.filter((c) => c.popular && isAway(c)),
    findCar: byId(cars),
    carsBySize,
    // The smallest, then cheapest, car with enough seats; the biggest one for larger groups.
    carFor: (people) => carsBySize.find((c) => c.seats >= people) ?? carsBySize.at(-1),
    cheapestCar: [...cars].sort((a, b) => a.perKm - b.perKm)[0],
    findPackage: byId(packages),
    currentOffers: (today) => packages.filter((p) => onOffer(p, today)),
    findPlace: byId(places),
    textOf: byId(pages), // server only, see lib/pageTexts.js
    phones: [settings.phone1, settings.phone2].filter(Boolean),
    telLink: (phone = settings.phone1) => telLink(phone),
    whatsappLink: (text) => whatsappLink(text, whatsapp),
    // A short message in the visitor's own words, for example "please share the fare to Manali."
    askLink: (text) => whatsappLink(`Hi ${business.name}, ${text}`, whatsapp),
    mapLink: `https://www.google.com/maps/search/?api=1&query=${office}`,
    mapEmbed: `https://www.google.com/maps?q=${office}&output=embed`,
  };
}

// The part the browser needs: nothing hidden, and long texts stay on the page that shows them.
export const forBrowser = ({ cities, pairs, cars, packages, places, settings }) => ({
  cities, pairs, cars, settings,
  packages: packages.map(({ points, days, stops, incl, excl, ...rest }) => rest),
  places: places.map(({ id, name, pic, city }) => ({ id, name, pic, city })),
});
