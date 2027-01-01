'use client';

import { useEffect, useRef } from 'react';
import { Photo } from '../ui';

// A question before photos are deleted. `children` are the answers; Escape closes it without one.
export default function Ask({ title, text, pics, onClose, children }) {
  const dialog = useRef(null);
  useEffect(() => dialog.current.showModal(), []);
  return (
    <dialog className="ask" ref={dialog} aria-labelledby="ask-title" onClose={onClose}>
      <h2 id="ask-title">{title}</h2>
      <p>{text}</p>
      <div className="ask-pics">{pics.map((pic) => <Photo key={pic} pic={pic} alt="The photo" sizes="140px" />)}</div>
      <div className="ask-btns">{children}<button className="btn btn-l" type="button" onClick={() => dialog.current.close()}>Cancel</button></div>
    </dialog>
  );
}
