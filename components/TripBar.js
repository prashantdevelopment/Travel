'use client';

import { useState } from 'react';
import Booker from './Booker';

export default function TripBar({ name, when, trip }) {
  const [open, setOpen] = useState(false);
  const toggle = () => { setOpen(!open); if (!open) window.scrollTo(0, 0); };
  return (
    <>
      <div className="trip-bar on-dark"><div className="wrap"><div><b>{name}</b><span>{when}</span></div><button type="button" className="btn btn-g btn-s" aria-expanded={open} aria-controls="edit-box" onClick={toggle}>{open ? 'Close' : 'Edit'}</button></div></div>
      <div className="wrap" id="edit-box" hidden={!open}><Booker flat start={trip} /></div>
    </>
  );
}
