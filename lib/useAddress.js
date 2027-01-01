'use client';

import { useEffect, useLayoutEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';

// What follows the ? in the address, for pages that are finished ahead of time. For Next.js such a page
// stays the same page when only this changes, so the scroll to the top is done here. Back and forward
// keep the place the visitor left.
export function useAddress() {
  const params = useSearchParams();
  const address = params.toString();
  const shown = useRef(address);
  const travelled = useRef(false);

  useEffect(() => {
    const travel = () => { travelled.current = true; };
    addEventListener('popstate', travel);
    return () => removeEventListener('popstate', travel);
  }, []);

  useLayoutEffect(() => {
    if (shown.current === address) return;
    shown.current = address;
    if (!travelled.current) scrollTo({ top: 0, behavior: 'instant' });
    travelled.current = false;
  }, [address]);

  return Object.fromEntries(params);
}
