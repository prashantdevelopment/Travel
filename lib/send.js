'use client';

import { whatsappLink } from './business';
import { writeDraft } from './draft';
import { buildMessage, newRef } from './request';

// Remembers what was sent for the thank you page.
export const markSent = (sent) => writeDraft('sent', sent);

// For short forms with no review page: open WhatsApp with the message at once.
export function sendNow(title, groups, name = '') {
  const ref = newRef();
  const text = buildMessage(title, ref, groups);
  window.open(whatsappLink(text), '_blank', 'noopener');
  markSent({ ref, text, name });
}
