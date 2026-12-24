'use client';

import { useState } from 'react';
import Link from 'next/link';
import { categories } from '@/lib/cabs';
import { tripQuery } from '@/lib/fare';
import { plural, rupees } from '@/lib/format';
import Chips from './Chips';
import { CarName, Photo, Specs } from './ui';

export default function CarList({ trip, options }) {
  const [shown, setShown] = useState('all');
  return (
    <>
      <Chips label="Car type" options={[['all', 'All cars'], ...categories.map((c) => [c.id, c.name])]} value={shown} onChange={setShown} />
      {categories.filter((c) => shown === 'all' || shown === c.id).map(({ id, name, text }) => (
        <div className="car-group" key={id}>
          <h2>{name}</h2><p className="muted small">{text}</p>
          <div className="cars">
            {options.filter((o) => o.model.category === id).map(({ model, fare }) => (
              <article className="car wide" key={model.id}>
                <div className="pic"><Photo pic={`car-${model.id}`} alt={model.name} sizes="(min-width: 768px) 200px, 112px" /></div>
                <div className="car-main"><CarName model={model} /><Specs model={model} /><p className="small muted">{fare.billedKm} km and {fare.days === 1 ? 'driver allowance' : `${plural(fare.days, 'day')} of driver allowance`} included</p></div>
                <div className="car-foot"><div className="price"><b>{rupees(fare.total)}</b></div><Link className="btn btn-y btn-s" href={`/cabs/book?${tripQuery(trip, model.id)}`} aria-label={`Select ${model.name} for ${rupees(fare.total)}`}>Select</Link></div>
              </article>
            ))}
          </div>
        </div>
      ))}
    </>
  );
}
