// Turns what a browser sent into a request we can save. Nothing in it is trusted: only known fields are
// read, choices must be ones we offer, and the fare and every line are worked out again from our own data.
import { findModel } from './cabs.js';
import { cities } from './cities.js';
import { quote, readTrip, validateTrip } from './fare.js';
import { findPackage } from './packages.js';
import { budgets, emptyPlan, planGroups, planPlaces, stays, stepErrors } from './plan.js';
import { cabGroups, cleanPhone, dailyErrors, dailyGroups, isRef, questionErrors, questionGroups, routeName, topics, validateDetails } from './request.js';

const text = (from, key, max) => (typeof from?.[key] === 'string' ? from[key].trim().slice(0, max) : '');
const oneOf = (list, value, otherwise) => (list.includes(value) ? value : otherwise);
const whole = (value, min, max, otherwise) => (Number.isInteger(value) && value >= min && value <= max ? value : otherwise);
const problems = (errors) => Object.values(errors).some(Boolean) && { errors };

const readers = {
  cab(body) {
    const trip = readTrip(body.trip ?? {});
    const model = findModel(body.car);
    if (!model) return { errors: { car: 'Choose a car.' } };
    const time = text(body.details, 'time', 5);
    const details = {
      name: text(body.details, 'name', 60), phone: text(body.details, 'phone', 18), pickup: text(body.details, 'pickup', 140),
      people: text(body.details, 'people', 2), note: text(body.details, 'note', 300), time: /^\d\d:\d\d$/.test(time) ? time : '',
    };
    const wrong = problems({ ...validateTrip(trip), ...validateDetails(details, model.seats) });
    if (wrong) return wrong;
    const fare = quote(trip, model);
    if (!fare) return { errors: { to: 'We have no distance for this route.' } };
    return { type: 'booking', name: details.name, phone: details.phone, about: `${routeName(trip)}, ${model.name}`, date: trip.date, total: fare.total, groups: cabGroups(trip, model, fare, details) };
  },

  plan({ plan: sent }) {
    const pkg = findPackage(sent?.package);
    const plan = {
      package: pkg?.id ?? '',
      places: planPlaces.map((p) => p.name).filter((name) => Array.isArray(sent?.places) && sent.places.includes(name)),
      other: text(sent, 'other', 120), from: oneOf(cities.map((c) => c.name), sent?.from, emptyPlan.from),
      date: text(sent, 'date', 10), flexible: sent?.flexible === true, days: whole(sent?.days, 1, 30, emptyPlan.days),
      adults: whole(sent?.adults, 1, 40, emptyPlan.adults), kids: whole(sent?.kids, 0, 20, 0), car: findModel(sent?.car)?.id ?? '',
      stay: oneOf(stays.map(([name]) => name), sent?.stay, emptyPlan.stay), budget: oneOf(budgets, sent?.budget, ''),
      name: text(sent, 'name', 60), phone: text(sent, 'phone', 18), note: text(sent, 'note', 300),
    };
    const wrong = problems({ ...stepErrors(plan, 1), ...stepErrors(plan, 2), ...stepErrors(plan, 4) });
    if (wrong) return wrong;
    const going = pkg ? `${pkg.name}, ${pkg.stay}` : [...plan.places, plan.other].filter(Boolean).join(', ');
    return { type: pkg ? 'booking' : 'lead', name: plan.name, phone: plan.phone, about: going, date: plan.date, total: 0, groups: planGroups(plan) };
  },

  daily({ ride: sent }) {
    const ride = { pickup: text(sent, 'pickup', 80), drop: text(sent, 'drop', 80), date: text(sent, 'date', 10), phone: text(sent, 'phone', 18) };
    return problems(dailyErrors(ride)) || { type: 'lead', name: '', phone: ride.phone, about: `${ride.pickup} to ${ride.drop}`, date: ride.date, total: 0, groups: dailyGroups(ride) };
  },

  question({ question: sent }) {
    const question = { name: text(sent, 'name', 60), phone: text(sent, 'phone', 18), about: oneOf(topics, sent?.about, topics.at(-1)), text: text(sent, 'text', 500) };
    return problems(questionErrors(question)) || { type: 'lead', name: question.name, phone: question.phone, about: question.about, date: '', total: 0, groups: questionGroups(question) };
  },
};

// { errors } or { record }.
export function readRequest(body) {
  if (!Object.hasOwn(readers, body?.kind) || !isRef(body.ref)) return { errors: { kind: 'Unknown request.' } };
  const { errors, ...record } = readers[body.kind](body);
  return errors ? { errors } : { record: { ref: body.ref, kind: body.kind, ...record, phone: cleanPhone(record.phone) } };
}
