import { getSite } from '@/lib/getSite';
import { siteUrl } from '@/lib/site';

const pages = ['', '/cabs', '/cabs/daily', '/packages', '/destinations', '/chardham', '/offers', '/fleet', '/plan', '/about', '/contact', '/help'];

export default async function sitemap() {
  const { packages, places } = await getSite();
  return [...pages, ...packages.map((p) => `/packages/${p.id}`), ...places.map((p) => `/destinations/${p.id}`)].map((path) => ({ url: siteUrl + path }));
}
