import { after } from 'next/server';
import { hasDb } from '@/lib/db';
import { getSite } from '@/lib/getSite';
import { readRequest } from '@/lib/incoming';
import { mailOwner } from '@/lib/mail';
import { ipOf } from '@/lib/rateLimit';
import { siteUrl } from '@/lib/site';
import { allow, saveRequest } from '@/lib/store';

const MAX_LENGTH = 10_000;

const refuse = (status, error, extra) => Response.json({ error, ...extra }, { status });

// Saves a booking or lead for the admin and emails it to the owner. The visitor's WhatsApp opens by itself in the browser.
export async function POST(request) {
  const { headers } = request;
  const origin = headers.get('origin');
  if (!origin || URL.parse(origin)?.host !== headers.get('host')) return refuse(403, 'Not allowed.');
  if (!headers.get('content-type')?.startsWith('application/json')) return refuse(415, 'Send JSON.');
  if (!hasDb()) return refuse(503, 'Saving is not set up yet.');

  const raw = await request.text();
  if (raw.length > MAX_LENGTH) return refuse(413, 'Too long.');
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return refuse(400, 'Send JSON.');
  }

  let record;
  try {
    const site = await getSite();
    const read = readRequest(site, body);
    if (read.errors) return refuse(400, 'Please check your details.', { errors: read.errors });
    record = read.record;
    if (!(await allow('request', ipOf(headers), 10, 10))) return refuse(429, 'Too many requests. Please try again in a few minutes.');
    if (!(await saveRequest(record))) return refuse(409, 'This booking number is taken.');
    after(() => mailOwner(record, site.settings.email, siteUrl)); // the visitor does not wait for it
  } catch (error) {
    console.error('Saving a request failed:', error);
    return refuse(500, 'We could not save this.');
  }
  return Response.json({ ref: record.ref }, { status: 201 });
}
