'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { isHere } from './Header';
import { useSite } from './SiteContent';
import { Icon, Mark, external } from './ui';

const tabs = [['/', 'Home', 'home'], ['/cabs', 'Cabs', 'local_taxi'], ['/packages', 'Packages', 'luggage']];

export default function TabBar() {
  const path = usePathname();
  const { askLink, telLink } = useSite();
  return (
    <nav className="tabbar" aria-label="Quick links">
      {tabs.map(([href, text, icon]) => <Link key={href} href={href} aria-current={isHere(path, href) ? 'page' : undefined}><Icon name={icon} />{text}</Link>)}
      <a href={askLink('I want to book a taxi.')} {...external}><Mark name="wa" />WhatsApp</a>
      <a href={telLink()}><Icon name="call" />Call</a>
    </nav>
  );
}
