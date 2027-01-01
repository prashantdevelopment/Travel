// The live address, for Google, shared links and emails.
export const siteUrl = 'https://dhruvfinetrip.com';

// Where a visit to another address of the site (www, http, the first workers.dev one) belongs, or undefined.
export function rightAddress(address) {
  const { origin, hostname, pathname, search } = new URL(address);
  return origin === siteUrl || hostname === 'localhost' ? undefined : siteUrl + pathname + search;
}
