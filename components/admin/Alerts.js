'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { markAllSeen } from '@/app/admin/actions';
import { personName } from '@/lib/adminView';

const EVERY = 30_000;

// Two short notes. Browsers allow sound only after the owner has tapped the page once.
function chime(sound) {
  if (sound?.state !== 'running') return;
  [660, 880].forEach((pitch, i) => {
    const at = sound.currentTime + i * 0.18;
    const note = sound.createOscillator();
    const volume = sound.createGain();
    note.frequency.value = pitch;
    volume.gain.setValueAtTime(0.2, at);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.35);
    note.connect(volume).connect(sound.destination);
    note.start(at);
    note.stop(at + 0.4);
  });
}

// Tells the owner about new requests while the admin is open: a line on top, the tab title and a sound.
export default function Alerts({ count }) {
  const router = useRouter();
  const [fresh, setFresh] = useState(null);
  const known = useRef(count);

  useEffect(() => {
    known.current = count;
    if (!count) setFresh(null);
  }, [count]);

  useEffect(() => {
    let sound;
    const wake = () => { sound ??= new AudioContext(); };
    const look = async () => {
      const response = await fetch('/api/admin/unseen').catch(() => null);
      if (response?.status === 401) return router.refresh();
      if (!response?.ok) return;
      const now = await response.json();
      if (now.count > known.current) {
        setFresh(now.latest);
        chime(sound);
        router.refresh();
      }
      known.current = now.count;
    };
    const timer = setInterval(look, EVERY);
    addEventListener('pointerdown', wake, { once: true });
    return () => { clearInterval(timer); removeEventListener('pointerdown', wake); sound?.close(); };
  }, [router]);

  return (
    <div role="status">
      {count > 0 && (
        <div className="alert"><div className="wrap">
          <p><b>{fresh ? `You have a new ${fresh.type}` : `${count} not opened yet`}</b>{fresh && <span>{personName(fresh)}: {fresh.about}</span>}</p>
          <div className="btns">{fresh && <Link className="btn btn-n btn-s" href={`/admin/bookings/${fresh.ref}`}>Open</Link>}<form action={markAllSeen}><button className="btn btn-l btn-s" type="submit">Mark all as read</button></form></div>
        </div></div>
      )}
    </div>
  );
}
