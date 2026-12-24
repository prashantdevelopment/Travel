'use client';

import { useEffect, useRef, useState } from 'react';
import { monthNames, picks } from '@/lib/content';
import Chips from './Chips';
import { PlaceCard } from './ui';

export default function MonthPicks({ month: first }) {
  const [month, setMonth] = useState(first);
  const strip = useRef(null);

  // Start the strip at this month without moving the page.
  useEffect(() => {
    const el = strip.current;
    el.scrollLeft = el.children[first].offsetLeft - el.offsetLeft - 20;
  }, [first]);

  return (
    <>
      <Chips listRef={strip} label="Month" options={monthNames.map((name, i) => [i, name.slice(0, 3), name])} value={month} onChange={setMonth} />
      <div id="picks">
        <p className="month-line" role="status"><b>{monthNames[month]}.</b> Good trips for this month.</p>
        <div className="rail to-grid">{picks.filter((p) => p.months.includes(month)).map((p) => <PlaceCard key={p.name} place={p} href={p.href} />)}</div>
      </div>
    </>
  );
}
