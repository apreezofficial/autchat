'use client';

import { useEffect, useState } from 'react';

// "Install app" support. The browser fires `beforeinstallprompt` once; we keep it so any button can use it later.
type InstallEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};
let deferred: InstallEvent | null = null;
const CHANGE = 'autchat:pwa';

export function startPwaListeners() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferred = e as InstallEvent;
    window.dispatchEvent(new Event(CHANGE));
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    window.dispatchEvent(new Event(CHANGE));
  });
}

const standalone = () =>
  window.matchMedia('(display-mode: standalone)').matches ||
  (navigator as Navigator & { standalone?: boolean }).standalone === true;
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !('MSStream' in window);

export function useInstall() {
  const [, bump] = useState(0);
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    const h = () => bump((n) => n + 1);
    window.addEventListener(CHANGE, h);
    return () => window.removeEventListener(CHANGE, h);
  }, []);
  const installed = mounted && standalone();
  return {
    installed,
    canPrompt: mounted && !installed && deferred !== null,
    /** iOS has no install prompt; the user adds it from the Share menu. */
    ios: mounted && !installed && isIos(),
    async install() {
      if (!deferred) return false;
      await deferred.prompt();
      const { outcome } = await deferred.userChoice;
      deferred = null;
      window.dispatchEvent(new Event(CHANGE));
      return outcome === 'accepted';
    },
  };
}
