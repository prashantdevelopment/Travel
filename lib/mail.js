// Server only. Emails every new request to the owner through Resend (resend.com). Without RESEND_API_KEY
// nothing is sent. A failed email never fails the booking: it is already saved for the admin.
import { buildMessage, cleanLine } from './request.js';

const escape = (text) => cleanLine(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const titles = { cab: 'New cab booking', daily: 'New daily ride', question: 'New question' };

// The email for one saved request: the same lines as the WhatsApp message, as a table and as plain text.
export function requestMail({ ref, kind, type, name, phone, about, groups }, siteUrl) {
  const title = titles[kind] ?? (type === 'booking' ? 'New package booking' : 'New trip request');
  const admin = `${siteUrl}/admin/bookings/${ref}`;
  const table = groups.map(([heading, rows]) => `<h2 style="margin:24px 0 4px;font-size:16px">${escape(heading)}</h2><table style="width:100%;border-collapse:collapse">${rows.map(([label, value]) => `<tr><td style="width:38%;padding:8px 8px 8px 0;border-bottom:1px solid #e6dfd0;color:#5f584d;vertical-align:top">${escape(label)}</td><td style="padding:8px 0;border-bottom:1px solid #e6dfd0;font-weight:bold">${escape(value)}</td></tr>`).join('')}</table>`).join('');
  return {
    subject: cleanLine(`${title}: ${[name, about].filter(Boolean).join(', ')} (${ref})`),
    text: `${buildMessage(title, ref, groups).replaceAll('*', '')}\n\nCall: +91${phone}\nOpen in the admin: ${admin}`,
    html: `<div style="max-width:560px;margin:0 auto;font-family:Arial,sans-serif;font-size:15px;line-height:1.45;color:#0f2a44"><h1 style="margin:0;padding:16px;background:#0f2a44;color:#ffffff;font-size:20px">${title}</h1><div style="padding:0 16px 24px;border:1px solid #e6dfd0"><p>Booking no. <b>${ref}</b></p>${table}<p style="margin:24px 0 0"><a href="tel:+91${phone}" style="display:inline-block;margin:0 8px 8px 0;padding:12px 18px;background:#f5b700;color:#0f2a44;font-weight:bold;text-decoration:none">Call customer</a><a href="${admin}" style="display:inline-block;padding:12px 18px;background:#0f2a44;color:#ffffff;font-weight:bold;text-decoration:none">Open in admin</a></p></div></div>`,
  };
}

export async function mailOwner(record, to, siteUrl) {
  const key = process.env.RESEND_API_KEY;
  if (!key || !to) return;
  try {
    const response = await fetch(process.env.RESEND_URL ?? 'https://api.resend.com/emails', {
      method: 'POST',
      // The same number sent twice, for example after a reload, is one email.
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': record.ref },
      body: JSON.stringify({ from: 'Dhruv Fine Trip <bookings@dhruvfinetrip.com>', to, ...requestMail(record, siteUrl) }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Resend answered ${response.status}: ${(await response.json().catch(() => ({}))).name}`);
  } catch (error) {
    console.error(`No email for ${record.ref}:`, error.message);
  }
}
