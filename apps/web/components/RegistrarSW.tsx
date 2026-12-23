'use client';

import { useEffect } from 'react';

export function RegistrarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') navigator.serviceWorker?.register('/sw.js').catch(() => {});
  }, []);
  return null;
}
