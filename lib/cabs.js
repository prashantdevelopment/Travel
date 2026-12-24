// Cars for the cab search, grouped by category. `demoModel: true` marks cars added only to show the
// flow (not in the client's fleet); they carry a "Demo car" tag. Rates are demo figures until the
// client sends real ones, so every fare is shown with a "Demo fare" tag while DEMO_RATES is true.
// Every model's photo is car-<id> in /public/img.
export const DEMO_RATES = true;

export const categories = [
  { id: 'sedan', name: 'Sedan', text: 'Up to 4 people with luggage' },
  { id: 'suv', name: 'SUV and MUV', text: 'Families of 6 or 7, long hill drives' },
  { id: 'tempo', name: 'Tempo Traveller', text: 'Groups of up to 12' },
];

export const models = [
  { id: 'dzire', category: 'sedan', name: 'Swift Dzire', seats: 4, bags: 2, perKm: 12, driverPerDay: 300, note: 'Easy on the budget for city rides and daily pick and drop.' },
  { id: 'etios', category: 'sedan', name: 'Toyota Etios', seats: 4, bags: 3, perKm: 12, driverPerDay: 300, note: 'A spacious sedan with a big boot, good for Delhi trips.' },
  { id: 'amaze', category: 'sedan', name: 'Honda Amaze', seats: 4, bags: 2, perKm: 13, driverPerDay: 300, demoModel: true, note: 'A compact sedan for couples and small families.' },
  { id: 'ertiga', category: 'suv', name: 'Maruti Ertiga', seats: 6, bags: 2, perKm: 15, driverPerDay: 300, note: 'Comfortable for a family travelling with luggage.' },
  { id: 'innova', category: 'suv', name: 'Toyota Innova Crysta', seats: 7, bags: 3, perKm: 19, driverPerDay: 400, note: 'Roomy and steady on long hill drives. Our first choice for the Chardham Yatra.' },
  { id: 'hycross', category: 'suv', name: 'Toyota Innova Hycross', seats: 7, bags: 3, perKm: 22, driverPerDay: 400, demoModel: true, note: 'The newer Innova, for families who want extra comfort.' },
  { id: 'tempo', category: 'tempo', name: 'Tempo Traveller', seats: 12, bags: 8, perKm: 26, driverPerDay: 500, note: 'For bigger groups, yatra batches and family functions.' },
];

export const findModel = (id) => models.find((m) => m.id === id);

export const modelsIn = (categoryId) => models.filter((m) => m.category === categoryId);

// The smallest, then cheapest, car with enough seats; the biggest one for larger groups.
export const modelsBySize = [...models].sort((a, b) => a.seats - b.seats || a.perKm - b.perKm);
export const modelFor = (people) => modelsBySize.find((m) => m.seats >= people) ?? modelsBySize.at(-1);

export const cheapestModel = [...models].sort((a, b) => a.perKm - b.perKm)[0];
