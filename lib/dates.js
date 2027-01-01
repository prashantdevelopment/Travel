// Dates are YYYY-MM-DD strings, always read on the Indian calendar, so the server (UTC on Cloudflare)
// and every phone agree on what "today" is.
export const todayISO = (now = new Date()) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(now);

// A real calendar date (2026-02-31 is refused).
export const isDate = (value) => {
  const time = /^\d{4}-\d{2}-\d{2}$/.test(value ?? '') ? Date.parse(value) : NaN;
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(value);
};

export const addDays = (iso, days) => new Date(Date.parse(iso) + days * 86_400_000).toISOString().slice(0, 10);

const show = (iso, options) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-IN', { ...options, timeZone: 'UTC' });

export const shortDate = (iso) => show(iso, { weekday: 'short', day: 'numeric', month: 'short' });

export const longDate = (iso) => show(iso, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' });

// When something happened, on the Indian clock.
export const dateTime = (date) => date.toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Kolkata' });
