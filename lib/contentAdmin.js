// Helpers for the admin's content pages.
import { makeCatalog } from './catalog.js';
import { fieldsOf, photoInUse, uploadsOf } from './contentSets.js';

// Names for the lists, hidden cities included.
export const listNames = (content) => makeCatalog({ ...content, cities: content.cities.map((c) => ({ ...c, hidden: false })) });

// What the form in the browser needs: fields with their choices filled in, and the values.
export const itemForm = (name, content, item = {}) => ({
  fields: fieldsOf(name, item.id).map((f) => (f.options ? { ...f, options: f.options(content) } : f)),
  item,
  onlyHere: uploadsOf(item).filter((pic) => !photoInUse(pic, { ...content, [name]: [content[name]].flat().filter((x) => x !== item) })),
  uploads: (content.uploads ?? []).map((u) => u.pic),
});
