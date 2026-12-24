import Alerts from '@/components/admin/Alerts';
import { Brand } from '@/components/ui';
import { unseenRequests } from '@/lib/requests';
import { requireAdmin } from '@/lib/session';
import { logout } from '../actions';

export default async function PanelLayout({ children }) {
  await requireAdmin();
  const { count } = await unseenRequests();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="top"><div className="wrap">
        <Brand href="/admin" note="Admin" />
        <div className="admin-end"><a className="more" href="/" target="_blank">Website</a><form action={logout}><button className="more" type="submit">Log out</button></form></div>
      </div></header>
      <Alerts count={count} />
      <main id="main" className="wrap work" tabIndex={-1}>{children}</main>
    </>
  );
}
