'use client';

import { createContext, useContext, useMemo } from 'react';
import { makeCatalog } from '@/lib/catalog';

const Content = createContext(null);

// Hands the owner's content (lib/catalog.js, forBrowser) to every part that runs in the browser.
export default function SiteContent({ content, children }) {
  const site = useMemo(() => makeCatalog(content), [content]);
  return <Content value={site}>{children}</Content>;
}

export const useSite = () => useContext(Content);
