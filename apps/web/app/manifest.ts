import type { MetadataRoute } from 'next';

// Makes autchat installable as an app (Chrome, Edge, Android, and "Add to Home Screen" on iOS).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'autchat',
    short_name: 'autchat',
    description: 'Customer conversations handled by AI and your team.',
    id: '/dashboard',
    start_url: '/dashboard',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait-primary',
    background_color: '#141415',
    theme_color: '#141415',
    categories: ['business', 'productivity'],
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      {
        name: 'Inbox',
        url: '/dashboard/inbox',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }],
      },
      {
        name: 'Tickets',
        url: '/dashboard/tickets',
        icons: [{ src: '/icons/icon-192.png', sizes: '192x192' }],
      },
    ],
  };
}
