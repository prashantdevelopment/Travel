import AddBooking from '@/components/admin/AddBooking';
import { More } from '@/components/ui';
import { requireAdmin } from '@/lib/session';

export const metadata = { title: 'Add a booking' };

export default async function NewBooking() {
  await requireAdmin();
  return (
    <>
      <p><More href="/admin">All bookings</More></p>
      <div className="title"><div><h1>Add a booking</h1><p>For a trip someone booked on the phone.</p></div></div>
      <AddBooking />
    </>
  );
}
