import { places } from '@/lib/content';
import { packages } from '@/lib/packages';
import { siteUrl } from '@/lib/site';

const pages = ['', '/cabs', '/cabs/daily', '/packages', '/destinations', '/chardham', '/offers', '/fleet', '/plan', '/about', '/contact', '/help'];

export default function sitemap() {
  return [...pages, ...packages.map((p) => `/packages/${p.id}`), ...places.map((p) => `/destinations/${p.id}`)].map((path) => ({ url: siteUrl + path }));
}
