import Link from 'next/link';

export default function NotHere() {
  return <div className="empty"><h1>This is not here</h1><p>It may have been deleted.</p><Link className="btn btn-y" href="/admin">Bookings and leads</Link></div>;
}
