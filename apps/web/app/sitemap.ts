import type { MetadataRoute } from 'next';
import { ALL_PAGES } from '@/lib/nav';
import { SITE_URL } from '@/lib/seo';

const CORE = [
  '/',
  '/pricing',
  '/company/about',
  '/company/contact',
  '/company/security',
  '/company/terms',
  '/company/privacy',
];

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    ...new Set([...CORE, ...ALL_PAGES.map(({ section, slug }) => `/${section}/${slug}`)]),
  ];
  return paths.map((path) => ({
    url: `${SITE_URL}${path === '/' ? '' : path}`,
    changeFrequency: path === '/' ? 'weekly' : 'monthly',
    priority:
      path === '/' ? 1 : path === '/pricing' ? 0.9 : path.startsWith('/products') ? 0.8 : 0.6,
  }));
}
