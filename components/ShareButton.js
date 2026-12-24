'use client';

import { Mark, external } from './ui';

// The page address is only known in the browser, so it is added on the tap.
export default function ShareButton({ text }) {
  const link = (more = '') => `https://wa.me/?text=${encodeURIComponent(text + more)}`;
  return <a className="btn btn-l btn-w" href={link()} onClick={(e) => { e.currentTarget.href = link(`\n${location.href}`); }} {...external}><Mark name="wa" />Share with family</a>;
}
