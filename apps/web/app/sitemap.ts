import type { MetadataRoute } from 'next';
import { ALL_PAGES } from '@/lib/nav';

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = process.env.NEXT_PUBLIC_SITE_URL;
  if (!origin) return [];
  return [
    ...new Set(['/', '/pricing', ...ALL_PAGES.map(({ section, slug }) => `/${section}/${slug}`)]),
  ].map((path) => ({ url: new URL(path, origin).href }));
}
