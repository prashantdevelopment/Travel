import AdminNav from '@/components/admin/AdminNav';
import Alerts from '@/components/admin/Alerts';
import { sets } from '@/lib/contentSets';
import { unseenRequests } from '@/lib/requests';
import { requireAdmin } from '@/lib/session';

const pages = [['/admin', 'Bookings and leads'], ...Object.entries(sets).map(([name, { label }]) => [`/admin/content/${name}`, label])];

export default async function PanelLayout({ children }) {
  await requireAdmin();
  const { count } = await unseenRequests();
  return (
    <div className="admin">
      <a className="skip" href="#main">Skip to content</a>
      <AdminNav pages={pages} />
      <div>
        <Alerts count={count} />
        <main id="main" className="wrap work" tabIndex={-1}>{children}</main>
      </div>
    </div>
  );
}
