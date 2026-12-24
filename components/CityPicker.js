'use client';

import { useEffect, useRef, useState } from 'react';
import { AskButton } from './contact';
import { useSite } from './SiteContent';
import { Icon } from './ui';

// Full screen list on phones, a centred panel on wider screens. `other` is the city already chosen on
// the other side, so it is left out.
export default function CityPicker({ field, other, onPick, onClose }) {
  const { cities, popularCities } = useSite();
  const dialog = useRef(null);
  const [text, setText] = useState('');

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  const choose = (id) => { onPick(id); dialog.current.close(); };
  const groups = [...new Set(cities.map((c) => c.group))];
  const search = text.trim();
  const pool = cities.filter((c) => c.id !== other);
  const found = pool.filter((c) => `${c.name} ${c.group}`.toLowerCase().includes(search.toLowerCase()));
  const popular = popularCities.slice(0, 5).filter((c) => c.id !== other);

  const row = (c) => <button key={c.id} type="button" data-city={c.id} onClick={() => choose(c.id)}><b>{c.name}</b><span>{c.group !== c.name && c.group}</span></button>;

  return (
    <dialog className="picker" ref={dialog} aria-labelledby="pick-title" onClose={onClose} onClick={(e) => e.target === e.currentTarget && dialog.current.close()}>
      <div className="dlg-top"><h2 id="pick-title">{field === 'from' ? 'Where do you start?' : 'Where are you going?'}</h2><button className="icon-btn" type="button" aria-label="Close" onClick={() => dialog.current.close()}><Icon name="close" /></button></div>
      <div className="pick-find ff"><label className="sr" htmlFor="find">Search a city</label><input id="find" type="search" placeholder="Search a city" autoComplete="off" enterKeyHint="search" value={text} onChange={(e) => setText(e.target.value)} /></div>
      <div className="pick-list">
        {search ? (
          found.length ? found.map(row) : (
            <div className="empty">
              <h3>No match for &quot;{search}&quot;</h3>
              <p>We cover every route. Send us the place for a fare.</p>
              <AskButton className="btn btn-y" text={`please share the fare for a trip to ${search}.`}>Ask the fare</AskButton>
            </div>
          )
        ) : field === 'from' ? (
          groups.map((group) => <div key={group}><h3>{group}</h3>{pool.filter((c) => c.group === group).map(row)}</div>)
        ) : (
          <><h3>Popular</h3>{popular.map(row)}<h3>All places</h3>{pool.filter((c) => !popular.includes(c)).map(row)}</>
        )}
      </div>
    </dialog>
  );
}
