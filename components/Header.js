'use client';

import { useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { business, formatPhone, telLink } from '@/lib/business';
import { currentOffers } from '@/lib/packages';
import { AskButton, Brand, CallButton, Icon } from './ui';

// Offers are linked only while there is one to show.
const offers = currentOffers().length ? [['/offers', 'Offers']] : [];
const nav = [['/cabs', 'Cabs'], ['/packages', 'Packages'], ['/destinations', 'Destinations'], ['/chardham', 'Chardham Yatra'], ...offers, ['/plan', 'Plan a trip']];
const menu = [['/', 'Home'], ['/cabs', 'Cabs and fares'], ['/plan', 'Plan a trip'], ['/packages', 'Tour packages'], ['/destinations', 'Destinations'], ['/chardham', 'Chardham Yatra'], ...offers, ['/fleet', 'Our cars'], ['/about', 'About us'], ['/help', 'Help'], ['/contact', 'Contact']];

export const isHere = (path, href) => path === href || (href !== '/' && path.startsWith(`${href}/`));

export default function Header() {
  const path = usePathname();
  const drawer = useRef(null);
  const close = () => drawer.current.close();
  const current = (href) => (isHere(path, href) ? 'page' : undefined);

  return (
    <>
      <header className="top"><div className="wrap">
        <Brand />
        <nav className="nav" aria-label="Main"><ul>{nav.map(([href, text]) => <li key={href}><Link href={href} aria-current={current(href)}>{text}</Link></li>)}</ul></nav>
        <div className="top-end">
          <a className="top-tel" href={telLink()} aria-label={`Call us on ${formatPhone(business.phones[0])}`}><Icon name="call" /><span>{formatPhone(business.phones[0])}</span></a>
          <button className="icon-btn menu-open" type="button" aria-label="Open menu" aria-haspopup="dialog" onClick={() => drawer.current.showModal()}><Icon name="menu" /></button>
          <Link className="btn btn-y btn-s" href="/cabs">Book a cab</Link>
        </div>
      </div></header>

      <dialog className="drawer" ref={drawer} aria-label="Menu" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="dlg-top"><Brand onClick={close} /><button className="icon-btn" type="button" aria-label="Close menu" onClick={close}><Icon name="close" /></button></div>
        <nav aria-label="Menu">{menu.map(([href, text]) => <Link key={href} href={href} aria-current={current(href)} onClick={close}>{text}<Icon name="chevron_right" /></Link>)}</nav>
        <div className="dlg-foot"><CallButton className="btn btn-n" /><AskButton text="I want to book a taxi.">WhatsApp</AskButton></div>
      </dialog>
    </>
  );
}
