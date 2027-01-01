'use client';

import Link, { useLinkStatus } from 'next/link';

function Opening() {
  const { pending } = useLinkStatus();
  return pending && <span className="opening" role="status"><span className="sr">Opening</span></span>;
}

// A link inside the admin. It shows that the tap worked while the page comes from the database, and never loads
// pages in advance: that would ask the database once for every link on the screen.
export const AdminLink = ({ children, ...props }) => <Link {...props} prefetch={false}>{children}<Opening /></Link>;
