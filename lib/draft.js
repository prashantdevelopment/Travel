'use client';

// What the visitor has typed, kept in this tab only (sessionStorage), so Back, a reload or a phone that
// drops the page while WhatsApp is open does not lose it.
import { useCallback, useEffect, useRef, useState } from 'react';

export function readDraft(key, empty) {
  try {
    return { ...empty, ...JSON.parse(sessionStorage.getItem(key)) };
  } catch {
    return empty;
  }
}

export function writeDraft(key, value) {
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is full or blocked: the form still works on this page.
  }
}

// [draft, change(patch), ready]. `ready` turns true once the saved draft has been read.
export function useDraft(key, empty) {
  const [draft, setDraft] = useState(empty);
  const [ready, setReady] = useState(false);
  const latest = useRef(empty);

  useEffect(() => {
    latest.current = readDraft(key, empty);
    setDraft(latest.current);
    setReady(true);
  }, [key, empty]);

  // Written at once, not after the next render, so the next page always finds it.
  const change = useCallback((patch) => {
    latest.current = { ...latest.current, ...patch };
    writeDraft(key, latest.current);
    setDraft(latest.current);
  }, [key]);

  return [draft, change, ready];
}
