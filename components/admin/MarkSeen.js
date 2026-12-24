'use client';

import { useEffect } from 'react';
import { markSeen } from '@/app/admin/actions';

// Opening a booking marks it as read. Done here and not while the page is built, so a preload never does it.
export default function MarkSeen({ bookingRef }) {
  useEffect(() => { markSeen(bookingRef); }, [bookingRef]);
  return null;
}
