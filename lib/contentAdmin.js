// Server only. Helpers for the admin's content pages.
import { makeCatalog } from './catalog.js';
import { sets } from './contentSets.js';
import { hasPhotoStore } from './photoStore.js';

// Names for the lists, hidden cities included.
export const listNames = (content) => makeCatalog({ ...content, cities: content.cities.map((c) => ({ ...c, hidden: false })) });

// What the form in the browser needs: fields with their choices filled in, and the values.
export const itemForm = (name, content, item = {}) => ({
  fields: sets[name].fields.map((f) => (f.options ? { ...f, options: f.options(content) } : f)),
  item,
  uploads: (content.uploads ?? []).map((u) => u.pic),
  canUpload: hasPhotoStore(),
});
