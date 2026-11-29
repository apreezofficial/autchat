'use client';

import { useEffect, useState } from 'react';

/** Public address of this site, used in embed snippets and share links. */
export const DEFAULT_SITE = process.env.NEXT_PUBLIC_SITE_URL || 'https://autchat.apcodesphere.xyz';

/** The site address. Starts from the configured value and switches to the address the page is served from. */
export function useSiteUrl(): string {
  const [site, setSite] = useState(DEFAULT_SITE);
  useEffect(() => {
    const configured = process.env.NEXT_PUBLIC_SITE_URL;
    setSite(configured || window.location.origin);
  }, []);
  return site.replace(/\/$/, '');
}
