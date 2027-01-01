import { AdminLink } from '@/components/admin/AdminLink';
import { Icon, Mark, external } from '@/components/ui';
import { filters, kindLine, personName, replyText, statusName } from '@/lib/adminView';
import { telLink, whatsappLink } from '@/lib/business';
import { dateTime, shortDate } from '@/lib/dates';
import { rupees } from '@/lib/format';
import { countByStatus, listRequests } from '@/lib/store';
import { requireAdmin } from '@/lib/session';

export const metadata = { title: 'Bookings and leads' };

const text = (value) => (typeof value === 'string' ? value.trim().slice(0, 80) : '');

export default async function Bookings({ searchParams }) {
  await requireAdmin();
  const query = await searchParams;
  const search = text(query.q);
  const show = filters.some(([id]) => id === query.show) ? query.show : 'all';
  const page = Math.min(Math.max(parseInt(query.page, 10) || 1, 1), 1000);
  const [{ rows, more }, counts] = await Promise.all([listRequests({ show, search, page }), countByStatus()]);
  const all = Object.values(counts).reduce((sum, n) => sum + n, 0);
  const address = (change) => `/admin?${new URLSearchParams({ show, ...(search && { q: search }), ...change })}`;

  return (
    <>
      <div className="title"><div><h1>Bookings and leads</h1><p>Newest first. A lead is someone who asked for a plan or a price.</p></div><AdminLink className="btn btn-y" href="/admin/bookings/new">Add a booking</AdminLink></div>
      <ul className="stats">{[['New', counts.new], ['Confirmed', counts.confirmed], ['Completed', counts.done], ['All', all]].map(([label, n = 0]) => <li key={label}><b>{n}</b><span>{label}</span></li>)}</ul>
      <div className="tools">
        <form className="search ff" action="/admin"><input type="hidden" name="show" value={show} /><input type="search" name="q" key={search} defaultValue={search} maxLength={80} aria-label="Search" placeholder="Name, phone, number or place" /><button className="btn btn-n" type="submit">Search</button></form>
        <nav className="chips" aria-label="Show">{filters.map(([id, label]) => <AdminLink key={id} href={address({ show: id })} aria-current={show === id ? 'page' : undefined}>{label}</AdminLink>)}</nav>
      </div>

      {rows.length ? (
        <ul className="list">{rows.map((r) => (
          <li className={`row${r.seen ? '' : ' unread'}`} key={r.ref}>
            <div>
              <p><span className={`state ${r.status}`}>{statusName(r.status)}</span> {kindLine(r)}{!r.seen && <span className="sr">, not opened yet</span>}</p>
              <h2><AdminLink href={`/admin/bookings/${r.ref}`}>{personName(r)}</AdminLink></h2>
              <p>{[r.about, r.date && `Travel on ${shortDate(r.date)}`, (r.finalFare || r.total) && rupees(r.finalFare || r.total)].filter(Boolean).join('. ')}</p>
              <p className="small">Received {dateTime(r.createdAt)}</p>
            </div>
            <div className="acts">
              <a className="btn btn-l btn-s" href={telLink(r.phone)} aria-label={`Call ${personName(r)}`}><Icon name="call" />Call</a>
              <a className="btn btn-l btn-s" href={whatsappLink(replyText(r), `91${r.phone}`)} {...external} aria-label={`WhatsApp ${personName(r)}`}><Mark name="wa" />WhatsApp</a>
            </div>
          </li>
        ))}</ul>
      ) : all ? (
        <div className="empty"><h2>Nothing matches</h2><p>Try another word or status.</p><AdminLink className="btn btn-l" href="/admin">Show all</AdminLink></div>
      ) : (
        <div className="empty"><h2>No bookings yet</h2><p>Every booking, trip plan and question from the website shows here.</p></div>
      )}
      {(page > 1 || more) && <div className="btns after">{page > 1 && <AdminLink className="btn btn-l" href={address({ page: page - 1 })}>Newer</AdminLink>}{more && <AdminLink className="btn btn-l" href={address({ page: page + 1 })}>Older</AdminLink>}</div>}
    </>
  );
}
