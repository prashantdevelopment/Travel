'use server';

// Everything the owner can change on the website. Each action is a public address, so each checks the session,
// the set and the whole result before anything is saved. After a save every public page is made again.
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { changeSet } from '@/lib/store';
import { isSet, newId, problemWith, readItem, sets, uploadsOf } from '@/lib/contentSets';
import { CONTENT_TAG } from '@/lib/getSite';
import { dropPhoto } from '@/lib/photoLibrary';
import { requireAdmin } from '@/lib/session';

async function save(name, change) {
  await requireAdmin();
  if (!isSet(name)) return { error: 'There is no such list.' };
  try {
    const result = await changeSet(name, (content) => {
      const next = change(content);
      const error = next.items && problemWith({ ...content, [name]: next.items });
      return error ? { error } : next;
    });
    if (!result.items) return result;
  } catch (error) {
    console.error('Saving content failed:', error);
    return { error: 'The database did not answer. Nothing was saved, please try again.' };
  }
  updateTag(CONTENT_TAG);
  return { saved: true };
}

// Deletes the photos an item no longer has, when the owner said so. One that is used somewhere else stays.
// True when Cloudflare or the database did not answer, so a photo is still there.
async function dropPhotos(before, after) {
  const stay = uploadsOf(after);
  let kept = false;
  for (const pic of uploadsOf(before)) if (!stay.includes(pic) && (await dropPhoto(pic)).failed) kept = true;
  return kept;
}

const GONE = { error: 'This was deleted. Go back to the list.' };

// Adds an item (no id) or changes one. Settings are one form with no list.
export async function saveItem(name, id, _, form) {
  const { single, forms } = isSet(name) ? sets[name] : {};
  if (forms && !id) return { error: 'This cannot be changed here.' };
  let before;
  let after;
  const result = await save(name, (content) => {
    const items = content[name];
    before = single ? items : items.find((x) => x.id === id);
    const others = single ? [] : items.filter((x) => x.id !== id);
    if (!single && id && others.length === items.length) return GONE;
    const { item, errors } = readItem(name, form, content, others, id);
    if (Object.keys(errors).length) return { errors };
    after = item;
    if (single) return { items: item };
    return { items: id ? items.map((x) => (x.id === id ? { ...x, ...item } : x)) : [...items, { id: newId(name, item, items), ...item }] };
  });
  const kept = result.saved && form.get('dropPhotos') === 'yes' && (await dropPhotos(before, after));
  if (result.saved && !single) redirect(`/admin/content/${name}?saved=1${kept ? '&photo=kept' : ''}`);
  return { ...result, kept };
}

const changes = {
  up: (items, i) => items.with(i, items[Math.max(i - 1, 0)]).with(Math.max(i - 1, 0), items[i]),
  down: (items, i) => changes.up(items, Math.min(i + 1, items.length - 1)),
  hide: (items, i) => items.with(i, { ...items[i], hidden: true }),
  show: (items, i) => items.with(i, { ...items[i], hidden: false }),
  delete: (items, i) => items.toSpliced(i, 1),
};

// The buttons of one item.
export async function changeItem(name, id, _, form) {
  const withPhotos = form.get('do') === 'deleteWithPhotos';
  const what = withPhotos ? 'delete' : form.get('do');
  let before;
  if (!Object.hasOwn(changes, what) || (isSet(name) && (sets[name].single || sets[name].forms))) return { error: 'This cannot be changed here.' };
  const result = await save(name, (content) => {
    const i = content[name].findIndex((x) => x.id === id);
    before = content[name][i];
    return i < 0 ? GONE : { items: changes[what](content[name], i) };
  });
  const kept = result.saved && withPhotos && (await dropPhotos(before));
  if (result.saved && what === 'delete') redirect(`/admin/content/${name}?deleted=1${kept ? '&photo=kept' : ''}`);
  return result;
}
