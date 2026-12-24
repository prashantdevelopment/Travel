// The name of the business, which does not change, and how links are built. Phones, address and social
// pages are settings the owner edits (lib/catalog.js puts them into these links).
export const business = { name: 'Dhruv Fine Trip' };

export const telLink = (phone) => `tel:+91${phone}`;

export const formatPhone = (phone) => `+91 ${phone.slice(0, 5)} ${phone.slice(5)}`;

// `to` is a number with its country code.
export const whatsappLink = (text, to) => `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
