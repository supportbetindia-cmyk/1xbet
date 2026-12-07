import type { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';

const BASE = 'https://www.1xbetgames.co';

// Non-www 308-redirects to www, so every URL here is the www form — a sitemap
// full of redirects is a crawl-budget leak.
const ROUTES = [
  '',
  '/sports-betting',
  '/cricket-betting',
  '/football-betting',
  '/soccer',
  '/tennis-betting',
  '/basketball-betting',
  '/horse-racing-betting',
  '/badminton-betting',
  '/online-casino-games',
  '/casino',
  '/1xgames-online',
  '/promotions',
  '/about',
  '/provably-fair',
  '/responsible-gaming',
  '/blog',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticRoutes = ROUTES.map((path) => ({
    url: `${BASE}${path}`,
    lastModified: now,
    changeFrequency: 'weekly' as const,
    priority: path === '' ? 1 : 0.8,
  }));

 
  try {
    const supabase = await createClient();
    const { data: posts } = await supabase
      .from('posts')
      .select('slug, updated_at, canonical_url')
      .eq('published', true)
      .order('created_at', { ascending: false });

    // Sitemaps should only list canonical URLs, so skip posts that point their canonical elsewhere.
    const blogRoutes = (posts ?? [])
      .map((post) => ({ ...post, url: `${BASE}/blog/${post.slug}` }))
      .filter((post) => !post.canonical_url || post.canonical_url === post.url)
      .map((post) => ({
        url: post.url,
        lastModified: new Date(post.updated_at),
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      }));

    return [...staticRoutes, ...blogRoutes];
  } catch {
    return staticRoutes;
  }
}
