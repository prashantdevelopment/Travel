import { unseenRequests } from '@/lib/requests';
import { isAdmin } from '@/lib/session';

// The browser tab shows how many requests the owner has not opened yet: "(2) Bookings and leads | Admin".
export async function generateMetadata() {
  const { count } = (await isAdmin()) ? await unseenRequests().catch(() => ({})) : {};
  return { title: { default: 'Admin', template: `${count ? `(${count}) ` : ''}%s | Admin` }, robots: { index: false, follow: false } };
}

export default function AdminLayout({ children }) {
  return children;
}
