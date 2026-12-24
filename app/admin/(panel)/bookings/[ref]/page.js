import { notFound } from 'next/navigation';
import ManageForm from '@/components/admin/ManageForm';
import MarkSeen from '@/components/admin/MarkSeen';
import { Icon, Mark, More, Sum, external } from '@/components/ui';
import { kindLine, personName, replyText } from '@/lib/adminView';
import { telLink, whatsappLink } from '@/lib/business';
import { dateTime } from '@/lib/dates';
import { findRequest } from '@/lib/requests';
import { requireAdmin } from '@/lib/session';
import { deleteBooking } from '../../../actions';

export const metadata = { title: 'Booking' };

export default async function Booking({ params }) {
  await requireAdmin();
  const booking = await findRequest((await params).ref);
  if (!booking) notFound();
  const { ref, phone, groups, status, finalFare, driver, memo, total } = booking;

  return (
    <>
      {!booking.seen && <MarkSeen bookingRef={ref} />}
      <p><More href="/admin">All bookings</More></p>
      <div className="title"><div><h1>{personName(booking)}</h1><p>{kindLine(booking)}. Received {dateTime(booking.createdAt)}.</p></div>
        <div className="acts"><a className="btn btn-l" href={telLink(phone)}><Icon name="call" />Call</a><a className="btn btn-l" href={whatsappLink(replyText(booking), `91${phone}`)} {...external}><Mark name="wa" />Message</a></div></div>
      <div className="split">
        <div className="panel">{groups.map(([title, rows]) => <section className="sum-group" key={title}><div className="head"><h2>{title}</h2></div><Sum rows={rows} /></section>)}</div>
        <div className="panel">
          <h2>Manage</h2>
          <ManageForm booking={{ ref, status, finalFare, driver, memo, total }} />
          <details className="delete"><summary>Delete this booking</summary><p>It is removed for good. To keep a record, set the status to Cancelled instead.</p><form action={deleteBooking.bind(null, ref)}><button className="btn btn-d btn-w" type="submit">Yes, delete it</button></form></details>
        </div>
      </div>
    </>
  );
}
