import type { MetadataRoute } from 'next';
import { supabase } from '@/lib/supabase';
import { SITE_URL } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [{ url: SITE_URL, changeFrequency: 'hourly', priority: 1 }];
  if (!supabase) return entries;

  const [{ data: cats }, { data: articles }] = await Promise.all([
    supabase.from('categories').select('slug').eq('is_active', true),
    supabase.from('articles').select('slug,published_at,updated_at').eq('status', 'published').order('published_at', { ascending: false }).limit(1000),
  ]);

  for (const c of cats || []) {
    entries.push({ url: `${SITE_URL}/category/${encodeURIComponent(c.slug)}`, changeFrequency: 'daily', priority: 0.6 });
  }
  for (const a of articles || []) {
    entries.push({
      url: `${SITE_URL}/article/${encodeURIComponent(a.slug)}`,
      lastModified: a.updated_at || a.published_at || undefined,
      changeFrequency: 'weekly',
      priority: 0.8,
    });
  }
  return entries;
}
