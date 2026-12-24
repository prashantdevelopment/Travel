'use client';

import { whatsappLink } from './business';
import { writeDraft } from './draft';
import { buildMessage, newRef } from './request';

const saving = {};

// Saves a request for the owner, once per booking number. A failed try is forgotten, so it can be tried again.
export const saveRequest = (request) => (saving[request.ref] ??= fetch('/api/requests', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(request),
  keepalive: true, // finishes even if the phone switches to WhatsApp and drops this page
}).then((response) => {
  if (!response.ok) throw new Error(`Not saved: ${response.status}`);
}).catch((error) => {
  delete saving[request.ref];
  throw error;
}));

// Starts saving at the tap. The thank you page reads the result and tries once more if it failed.
export function markSent(sent) {
  writeDraft('sent', { ...sent, saved: false });
  saveRequest(sent.request).catch(() => {});
}

// For short forms with no review page: open WhatsApp with the message at once.
export function sendNow(title, groups, request, name = '') {
  const ref = newRef();
  const text = buildMessage(title, ref, groups);
  window.open(whatsappLink(text), '_blank', 'noopener');
  markSent({ ref, text, name, booking: false, request: { ...request, ref } });
}
