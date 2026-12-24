// Cities the cab search knows, and approximate road distances between them.
// The tricity is one start zone: Zirakpur, Chandigarh, Mohali and Panchkula share every distance.
// Figures are for planning and fares, not exact; the client should check them once.
// `popular` cities come first in the lists, in this order.
export const TRICITY = 'Chandigarh tricity';

export const cities = [
  { id: 'zirakpur', name: 'Zirakpur', group: TRICITY },
  { id: 'chandigarh', name: 'Chandigarh', group: TRICITY },
  { id: 'mohali', name: 'Mohali', group: TRICITY },
  { id: 'panchkula', name: 'Panchkula', group: TRICITY },
  { id: 'shimla', name: 'Shimla', group: 'Himachal Pradesh', hours: 3, popular: true },
  { id: 'manali', name: 'Manali', group: 'Himachal Pradesh', hours: 8, popular: true },
  { id: 'delhi', name: 'Delhi', group: 'Delhi', hours: 5, popular: true },
  { id: 'kasauli', name: 'Kasauli', group: 'Himachal Pradesh', hours: 1.5, popular: true },
  { id: 'kasol', name: 'Kasol', group: 'Himachal Pradesh', hours: 7, popular: true },
  { id: 'haridwar', name: 'Haridwar', group: 'Uttarakhand', hours: 5, popular: true },
  { id: 'dharamshala', name: 'Dharamshala', group: 'Himachal Pradesh', hours: 6, popular: true },
  { id: 'amritsar', name: 'Amritsar', group: 'Punjab', hours: 5, popular: true },
  { id: 'delhi-airport', name: 'Delhi Airport', group: 'Delhi' },
  { id: 'rishikesh', name: 'Rishikesh', group: 'Uttarakhand', hours: 5.5 },
  { id: 'dehradun', name: 'Dehradun', group: 'Uttarakhand' },
  { id: 'ludhiana', name: 'Ludhiana', group: 'Punjab' },
  { id: 'jalandhar', name: 'Jalandhar', group: 'Punjab' },
];

// Distances in km between zones (a city outside the tricity is its own zone). Either order works.
const km = {
  'tricity|delhi': 250,
  'tricity|delhi-airport': 260,
  'tricity|shimla': 105,
  'tricity|kasauli': 55,
  'tricity|manali': 300,
  'tricity|kasol': 270,
  'tricity|dharamshala': 245,
  'tricity|amritsar': 230,
  'tricity|ludhiana': 100,
  'tricity|jalandhar': 150,
  'tricity|haridwar': 200,
  'tricity|rishikesh': 220,
  'tricity|dehradun': 170,
  'delhi|haridwar': 220,
  'delhi|rishikesh': 240,
  'delhi|dehradun': 250,
  'delhi|shimla': 345,
  'delhi|manali': 530,
  'delhi|amritsar': 450,
};

export const findCity = (id) => cities.find((c) => c.id === id);

const zoneOf = (city) => (city.group === TRICITY ? 'tricity' : city.id);

// Road km between two city ids, or null when we have no figure (same zone, unknown city or pair).
export function distanceKm(fromId, toId) {
  const from = findCity(fromId);
  const to = findCity(toId);
  if (!from || !to) return null;
  return km[`${zoneOf(from)}|${zoneOf(to)}`] ?? km[`${zoneOf(to)}|${zoneOf(from)}`] ?? null;
}

export const awayCities = cities.filter((c) => c.group !== TRICITY);
export const popularCities = cities.filter((c) => c.popular);
