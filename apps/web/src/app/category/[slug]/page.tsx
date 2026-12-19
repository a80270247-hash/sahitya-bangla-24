import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { SITE_NAME, safeDecode } from '@/lib/site';

export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

async function getCategory(rawSlug: string) {
  if (!supabase) return null;
  const { data } = await supabase.from('categories').select('id,name').eq('slug', safeDecode(rawSlug)).eq('is_active', true).maybeSingle();
  return data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const c = await getCategory(slug);
  if (!c) return { title: 'বিভাগ পাওয়া যায়নি' };
  return {
    title: c.name,
    description: `${SITE_NAME}-এ ${c.name} বিভাগের সর্বশেষ সংবাদ ও প্রতিবেদন।`,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { slug } = await params;
  const c = await getCategory(slug);
  if (!c || !supabase) notFound();

  const { data: stories } = await supabase
    .from('articles')
    .select('id,title,slug,excerpt,featured_image_url,published_at')
    .eq('category_id', c.id)
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(60);

  return (
    <main className="content-page">
      <header>
        <Link href="/" className="brandmark">
          সাহিত্য বাংলা <b>24</b>
        </Link>
        <Link href="/">প্রচ্ছদ</Link>
      </header>
      <h1>{c.name}</h1>
      <div className="story-grid">
        {(stories || []).map((s) => (
          <article className="story" key={s.id}>
            {s.featured_image_url && (
              <Link href={'/article/' + s.slug} aria-hidden="true" tabIndex={-1}>
                <img src={s.featured_image_url} alt="" loading="lazy" decoding="async" />
              </Link>
            )}
            <Link href={'/article/' + s.slug}>
              <h3>{s.title}</h3>
            </Link>
            {s.excerpt && <p>{s.excerpt}</p>}
          </article>
        ))}
      </div>
      {!stories?.length && <p className="empty-note">এই বিভাগে এখনো কোনো সংবাদ প্রকাশিত হয়নি।</p>}
    </main>
  );
}
