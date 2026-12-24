import { notFound } from 'next/navigation';
import DeleteItem from '@/components/admin/DeleteItem';
import ItemForm from '@/components/admin/ItemForm';
import { More, external } from '@/components/ui';
import { readContent } from '@/lib/content';
import { itemForm, listNames } from '@/lib/contentAdmin';
import { isSet, sets } from '@/lib/contentSets';
import { requireAdmin } from '@/lib/session';

export async function generateMetadata({ params }) {
  const { set, id } = await params;
  return { title: isSet(set) ? `${id === 'new' ? 'Add' : 'Edit'} ${sets[set].one ?? ''}` : 'Not found' };
}

// One item, or an empty form at /new.
export default async function ContentItem({ params }) {
  await requireAdmin();
  const { set: name, id } = await params;
  if (!isSet(name) || sets[name].single) notFound();
  const set = sets[name];
  const content = await readContent();
  const item = content[name].find((x) => x.id === id);
  if (!item && id !== 'new') notFound();

  return (
    <>
      <p><More href={`/admin/content/${name}`}>{set.label}</More></p>
      <div className="title"><div><h1>{item ? set.title(item, listNames(content)) : `Add a ${set.one}`}</h1>{item?.hidden && <p>Hidden, visitors do not see it.</p>}</div>{item && !item.hidden && set.page && <a className="more" href={set.page(item)} {...external}>See it on the website</a>}</div>
      <ItemForm name={name} id={item?.id} {...itemForm(name, content, item)} />
      {item && <DeleteItem name={name} id={id} one={set.one} />}
    </>
  );
}
