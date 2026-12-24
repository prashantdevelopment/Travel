'use client';

import { useState } from 'react';
import { plural } from '@/lib/format';
import Chips from './Chips';
import { useSite } from './SiteContent';
import { PackageCard } from './ui';

const filters = { all: () => true, tour: (p) => p.price, yatra: (p) => p.area === 'yatra', himachal: (p) => p.area === 'himachal' };

export default function PackageList() {
  const [filter, setFilter] = useState('all');
  const shown = useSite().packages.filter(filters[filter]);
  return (
    <>
      <Chips label="Filter packages" options={[['all', 'All'], ['tour', 'Tours with price'], ['yatra', 'Yatra'], ['himachal', 'Himachal']]} value={filter} onChange={setFilter} />
      <p className="sr" role="status">{plural(shown.length, 'package')} shown</p>
      <div className="grid g3">{shown.map((p) => <PackageCard key={p.id} pkg={p} />)}</div>
    </>
  );
}
