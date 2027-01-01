// What search engines and AI read about the business and its pages (schema.org), next to the visible page.
// Only facts a visitor can see too. Demo fares are never in here.
import { business } from './business.js';
import { TRICITY, priceOf } from './catalog.js';
import { photoSrc } from './photos.js';
import { routeFares, routeHref } from './routes.js';
import { siteUrl } from './site.js';

const url = (path) => new URL(path, siteUrl).href;
const photo = (pic) => url(photoSrc(pic, 1400));
const provider = { '@id': `${siteUrl}/#business` };

export const businessSchema = (site) => {
  const { settings, phones, cities } = site;
  return {
    '@type': ['LocalBusiness', 'TravelAgency'], ...provider, name: business.name, description: site.textOf('shared').footer, url: siteUrl, image: photo(settings.heroPic), logo: url('/logo.svg'),
    telephone: phones.map((p) => `+91${p}`), email: settings.email || undefined, sameAs: [settings.facebook, settings.instagram].filter(Boolean), hasMap: site.mapLink,
    address: { '@type': 'PostalAddress', streetAddress: settings.address, addressLocality: 'Zirakpur', addressRegion: 'Punjab', addressCountry: 'IN' },
    areaServed: cities.filter((c) => c.group === TRICITY).map((c) => ({ '@type': 'City', name: c.name })),
  };
};

export const websiteSchema = { '@type': 'WebSite', name: business.name, url: siteUrl, inLanguage: 'en-IN', publisher: provider };

// trail: as for Crumbs. The page itself has no address.
export const crumbsSchema = (trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...trail].map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: href && url(href) })),
});

export const faqSchema = (items) => ({ '@type': 'FAQPage', mainEntity: items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

export function routeSchema(site, city) {
  const prices = routeFares(site, city).map((x) => x.oneWay);
  return {
    '@type': 'Service', serviceType: 'Taxi', name: `Zirakpur to ${city.name} taxi`, url: url(routeHref(city.id)), provider, areaServed: [{ '@type': 'City', name: 'Zirakpur' }, { '@type': 'Place', name: city.name }],
    offers: site.settings.demo ? undefined : { '@type': 'AggregateOffer', priceCurrency: 'INR', lowPrice: Math.min(...prices), highPrice: Math.max(...prices), offerCount: prices.length },
  };
}

export const packageSchema = (pkg) => ({
  '@type': 'TouristTrip', name: pkg.name, description: pkg.line, url: url(`/packages/${pkg.id}`), image: photo(pkg.pic), provider,
  offers: pkg.price ? { '@type': 'Offer', price: priceOf(pkg), priceCurrency: 'INR', url: url(`/packages/${pkg.id}`) } : undefined,
});
