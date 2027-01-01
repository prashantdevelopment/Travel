import { getSite } from '@/lib/getSite';
import { routeHref } from '@/lib/routes';
import { siteUrl } from '@/lib/site';

const pages = ['', '/cabs', '/cabs/daily', '/packages', '/destinations', '/chardham', '/offers', '/fleet', '/plan', '/about', '/contact', '/help'];

export default async function sitemap() {
  const { awayCities, packages, places } = await getSite();
  return [...pages, ...awayCities.map((c) => routeHref(c.id)), ...packages.map((p) => `/packages/${p.id}`), ...places.map((p) => `/destinations/${p.id}`)].map((path) => ({ url: siteUrl + path }));
}
