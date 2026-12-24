// Words and choices of the admin's booking pages.
import { business } from './business.js';
import { shortDate } from './dates.js';
import { rupees } from './format.js';

export const statuses = [['new', 'New'], ['confirmed', 'Confirmed'], ['done', 'Completed'], ['cancelled', 'Cancelled']];
export const filters = [['all', 'All'], ['booking', 'Bookings'], ['lead', 'Leads'], ...statuses];

export const statusName = (status) => statuses.find(([id]) => id === status)[1];

const kinds = { cab: 'cab', plan: 'trip plan', daily: 'daily ride', question: 'question', manual: 'added by you' };
export const kindLine = ({ type, kind, ref }) => `${type === 'booking' ? 'Booking' : 'Lead'}, ${kinds[kind]}, ${ref}`;

export const personName = ({ name }) => name || 'Website visitor';

// The WhatsApp message to the customer, by status.
export function replyText({ name, ref, about, status, date, finalFare, driver }) {
  const next = {
    new: 'We have received it and will confirm the car and fare shortly.',
    confirmed: ['Your trip is confirmed', date && ` for ${shortDate(date)}`, '.', finalFare && ` Fare: ${rupees(finalFare)}.`, driver && ` Driver and car: ${driver}.`].filter(Boolean).join(''),
    done: 'Thank you for travelling with us.',
    cancelled: 'It has been cancelled as discussed.',
  }[status];
  return `Hello ${name || 'there'}, this is ${business.name} about your request ${ref} (${about}). ${next}`;
}
