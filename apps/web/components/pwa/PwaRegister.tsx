'use client';

import { useEffect } from 'react';
import { startPwaListeners } from '@/lib/pwa';

// Registers the service worker (offline page, push) and starts listening for the install prompt.
export default function PwaRegister() {
  useEffect(() => {
    startPwaListeners();
    if ('serviceWorker' in navigator) {
      const register = () =>
        navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => undefined);
      if (document.readyState === 'complete') register();
      else window.addEventListener('load', register, { once: true });
    }
  }, []);
  return null;
}
