import Link from 'next/link';

export default function NoBooking() {
  return <div className="empty"><h1>No such booking</h1><p>It may have been deleted.</p><Link className="btn btn-y" href="/admin">All bookings</Link></div>;
}
