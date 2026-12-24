import SiteShell from '@/components/SiteShell';

// Content is kept until the owner saves. Months and offers follow the calendar, so pages are also built
// again at most once an hour.
export const revalidate = 3600;

export default function SiteLayout({ children }) {
  return <SiteShell>{children}</SiteShell>;
}
