import { JsonLd } from '@/components/JsonLd';
import SiteShell from '@/components/SiteShell';
import { getSite } from '@/lib/getSite';
import { businessSchema } from '@/lib/schema';

// Content is kept until the owner saves. Months and offers follow the calendar, so pages are also built
// again at most once an hour.
export const revalidate = 3600;

export default async function SiteLayout({ children }) {
  return <SiteShell><JsonLd data={businessSchema(await getSite())} />{children}</SiteShell>;
}
