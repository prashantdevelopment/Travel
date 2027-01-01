import { AdminLink } from '@/components/admin/AdminLink';
import { notFound } from 'next/navigation';
import ItemForm from '@/components/admin/ItemForm';
import RowActions from '@/components/admin/RowActions';
import { Photo } from '@/components/ui';
import { itemForm, listNames } from '@/lib/contentAdmin';
import { readContent } from '@/lib/store';
import { isSet, sets } from '@/lib/contentSets';
import { PHOTO_KEPT } from '@/lib/photos';
import { requireAdmin } from '@/lib/session';

export async function generateMetadata({ params }) {
  const { set } = await params;
  return { title: isSet(set) ? sets[set].label : 'Not found' };
}

export default async function ContentList({ params, searchParams }) {
  await requireAdmin();
  const { set: name } = await params;
  if (!isSet(name)) notFound();
  const set = sets[name];
  const [content, { saved, deleted, photo }] = await Promise.all([readContent(), searchParams]);
  const items = content[name];
  const names = listNames(content);
  const href = `/admin/content/${name}`;

  return (
    <>
      <div className="title"><div><h1>{set.label}</h1><p>{set.lead}</p></div>{!set.single && !set.forms && <AdminLink className="btn btn-y" href={`${href}/new`}>Add a {set.one}</AdminLink>}</div>
      <p className="save" role="status">{saved ? 'Saved. The website shows it now.' : deleted ? 'Deleted.' : ''}</p>
      {photo === 'kept' && <p className="err" role="alert">{PHOTO_KEPT}</p>}
      {set.single ? (
        <ItemForm name={name} {...itemForm(name, content, items)} />
      ) : items.length ? (
        <ul className="list">{items.map((item) => {
          const title = set.title(item, names);
          return (
            <li className={`row item${item.hidden ? ' off' : ''}`} key={item.id}>
              {item.pic && !set.forms && <div className="thumb"><Photo pic={item.pic} sizes="72px" /></div>}
              <div className="item-text">
                <h2><AdminLink href={`${href}/${item.id}`}>{title}</AdminLink></h2>
                <p>{item.hidden && <span className="state">Hidden</span>} {set.line(item)}</p>
              </div>
              {!set.forms && <RowActions name={name} id={item.id} title={title} hidden={Boolean(item.hidden)} />}
            </li>
          );
        })}</ul>
      ) : (
        <div className="empty"><h2>Nothing here yet</h2><p>The website leaves this part out until you add one.</p><AdminLink className="btn btn-l" href={`${href}/new`}>Add a {set.one}</AdminLink></div>
      )}
    </>
  );
}
