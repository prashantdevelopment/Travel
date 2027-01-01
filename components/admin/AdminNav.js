'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { logout } from '@/app/admin/actions';
import { Brand, Icon, external } from '../ui';
import { AdminLink } from './AdminLink';

const isOpen = (path, href) => (href === '/admin' ? path === href || path.startsWith('/admin/bookings') : path === href || path.startsWith(`${href}/`));

// The admin's pages: a column on wide screens, the same list in a drawer on phones.
export default function AdminNav({ pages }) {
  const path = usePathname();
  const drawer = useRef(null);
  const close = () => drawer.current.close();
  useEffect(close, [path]); // stays open until the page is there, so the tap is seen to work
  const links = pages.map(([href, label]) => <AdminLink key={href} href={href} aria-current={isOpen(path, href) ? 'page' : undefined} onClick={() => path === href && close()}>{label}</AdminLink>);
  const end = <><a className="more" href="/" {...external}>Open the website</a><form action={logout}><button className="more" type="submit">Log out</button></form></>;

  return (
    <>
      <header className="top admin-top"><div className="wrap">
        <Brand href="/admin" note="Admin" />
        <button className="icon-btn" type="button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => drawer.current.showModal()}><Icon name="menu" /></button>
      </div></header>
      <div className="side"><Brand href="/admin" note="Admin" /><nav aria-label="Admin">{links}</nav><div className="side-end">{end}</div></div>
      <dialog className="drawer" ref={drawer} aria-label="Menu" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="dlg-top"><Brand href="/admin" note="Admin" onClick={close} /><button className="icon-btn" type="button" aria-label="Close menu" onClick={close}><Icon name="close" /></button></div>
        <nav aria-label="Admin menu">{links}</nav>
        <div className="dlg-foot">{end}</div>
      </dialog>
    </>
  );
}
