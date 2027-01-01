// Words and choices of the admin's booking pages.
import { business } from './business.js';
import { longDate } from './dates.js';
import { rupees } from './format.js';
import { buildMessage, filled } from './request.js';

export const statuses = [['new', 'New'], ['confirmed', 'Confirmed'], ['done', 'Completed'], ['cancelled', 'Cancelled']];
export const filters = [['all', 'All'], ['booking', 'Bookings'], ['lead', 'Leads'], ...statuses];

export const statusName = (status) => statuses.find(([id]) => id === status)[1];

const kinds = { cab: 'cab', plan: 'trip plan', daily: 'daily ride', question: 'question', manual: 'added by you' };
export const kindLine = ({ type, kind, ref }) => `${type === 'booking' ? 'Booking' : 'Lead'}, ${kinds[kind]}, ${ref}`;

export const personName = ({ name }) => name || 'Website visitor';

// The WhatsApp message to the customer, by status: a title, one line, then the whole booking in the same lines
// the customer saw on the website. With a final fare the older prices are left out, so there is only one fare.
export function replyText({ type, kind, name, ref, status, date, finalFare, driver, groups }) {
  const what = type === 'booking' ? 'booking' : 'request';
  const [title, line] = {
    new: [`We have your ${what}`, kind === 'question' ? 'Thank you. We will answer your question shortly.' : 'Thank you. We will confirm the car and the fare shortly.'],
    confirmed: ['Your trip is confirmed', 'Please check the details below.'],
    done: ['Thank you for travelling with us', 'We hope you had a good trip.'],
    cancelled: [`Your ${what} is cancelled`, 'It has been cancelled as discussed.'],
  }[status];
  const isOldPrice = ([label, value]) => finalFare && label !== 'Budget' && String(value).startsWith('₹');
  const details = status === 'done' || status === 'cancelled' ? groups.slice(0, 1) : groups;
  const agreed = status === 'confirmed' ? filled([['Travel date', date && longDate(date)], ['Final fare', finalFare && rupees(finalFare)], ['Driver and car', driver]]) : [];
  const shown = [['Confirmed', agreed], ...details.map(([heading, rows]) => [heading, rows.filter((row) => !isOldPrice(row))])].filter(([, rows]) => rows.length);
  return `${buildMessage(title, ref, shown, `Hello ${name || 'there'},\n${line}`)}\n\n${business.name}`;
}
