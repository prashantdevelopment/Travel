import { Suspense } from 'react';
import { forBrowser } from '@/lib/catalog';
import { getSite } from '@/lib/getSite';
import SiteContent from './SiteContent';

// Gives a cab page the newest cars and rates, also in a tab that was open before the owner changed them.
// `wait` shows until the browser has read the address.
export default async function CabFrame({ wait, children }) {
  return <SiteContent content={forBrowser(await getSite())}><Suspense fallback={wait}>{children}</Suspense></SiteContent>;
}
