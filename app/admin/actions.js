'use server';

// Everything the owner can change. A Server Action is a public address, so each one checks the session first.
import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { statuses } from '@/lib/adminView';
import { checkPassword } from '@/lib/auth';
import { isDate, shortDate } from '@/lib/dates';
import { rupees } from '@/lib/format';
import { allow, ipOf } from '@/lib/rateLimit';
import { cleanPhone, filled, isPhone, newRef } from '@/lib/request';
import * as requests from '@/lib/requests';
import { endSession, requireAdmin, startSession } from '@/lib/session';

const text = (form, name, max) => String(form.get(name) ?? '').trim().slice(0, max);

// An amount typed by the owner: "₹15,450" is 15450, empty is 0, anything else is null.
const amount = (form, name) => {
  const typed = text(form, name, 12).replace(/[₹,\s]/g, '');
  return /^\d{0,7}$/.test(typed) ? Number(typed) : null;
};

export async function login(_, form) {
  const hash = process.env.ADMIN_PASSWORD_HASH;
  try {
    if (!(await allow('login', ipOf(await headers()), 5, 15))) return { error: 'Too many tries. Please wait 15 minutes.' };
  } catch (error) {
    console.error('Login failed:', error);
    return { error: 'The database did not answer. Please try again.' };
  }
  if (!hash || !checkPassword(text(form, 'password', 200), hash)) return { error: 'That did not work. Check the password.' };
  await startSession();
  redirect('/admin');
}

export async function logout() {
  await endSession();
  redirect('/admin/login');
}

export async function markSeen(ref) {
  await requireAdmin();
  await requests.markSeen(ref);
  revalidatePath('/admin', 'layout');
}

export async function markAllSeen() {
  await requireAdmin();
  await requests.markAllSeen();
  revalidatePath('/admin', 'layout');
}

export async function updateBooking(ref, _, form) {
  await requireAdmin();
  const values = { status: text(form, 'status', 20), finalFare: text(form, 'finalFare', 12), driver: text(form, 'driver', 100), memo: text(form, 'memo', 500) };
  const finalFare = amount(form, 'finalFare');
  if (!statuses.some(([id]) => id === values.status)) return { errors: { status: 'Choose a status.' } };
  if (finalFare === null) return { errors: { finalFare: 'Enter a number.' }, values, at: Date.now() };
  const { matchedCount } = await requests.updateRequest(ref, { ...values, finalFare });
  revalidatePath('/admin', 'layout');
  return matchedCount ? { saved: true, at: Date.now() } : { errors: { status: 'This booking was deleted.' } };
}

export async function deleteBooking(ref) {
  await requireAdmin();
  await requests.deleteRequest(ref);
  revalidatePath('/admin', 'layout');
  redirect('/admin');
}

// A booking taken on the phone.
export async function addBooking(_, form) {
  await requireAdmin();
  const values = { name: text(form, 'name', 60), phone: text(form, 'phone', 18), about: text(form, 'about', 120), date: text(form, 'date', 10), total: text(form, 'total', 12), pickup: text(form, 'pickup', 140), note: text(form, 'note', 300) };
  const total = amount(form, 'total');
  const errors = Object.fromEntries(filled([
    ['name', !values.name && 'Enter the name.'],
    ['phone', !isPhone(values.phone) && 'Enter a 10 digit mobile number.'],
    ['about', !values.about && 'Write the trip.'],
    ['date', values.date && !isDate(values.date) && 'Choose a date.'],
    ['total', total === null && 'Enter a number.'],
  ]));
  if (Object.keys(errors).length) return { errors, values };
  const { name, about, date } = values;
  const phone = cleanPhone(values.phone);
  const ref = newRef();
  const groups = [
    ['Trip', filled([['Trip', about], ['Travel date', date && shortDate(date)], ['Fare', total && rupees(total)], ['Pickup', values.pickup], ['Note', values.note]])],
    ['Customer', [['Name', name], ['Mobile', phone]]],
  ];
  await requests.saveRequest({ ref, kind: 'manual', type: 'booking', name, phone, about, date, total, groups }, true);
  revalidatePath('/admin', 'layout');
  redirect(`/admin/bookings/${ref}`);
}
