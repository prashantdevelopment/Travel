import Link from 'next/link';
import SiteShell from '@/components/SiteShell';
import { PageTop } from '@/components/ui';

export const metadata = { title: 'Page not found' };

export default function NotFound() {
  return (
    <SiteShell>
      <PageTop title="We could not find that page" text="The link may be old. These will get you moving again." trail={[['Not found']]} />
      <section className="sec"><div className="wrap btns"><Link className="btn btn-y" href="/">Go to home</Link><Link className="btn btn-l" href="/cabs">Search cabs</Link></div></section>
    </SiteShell>
  );
}
