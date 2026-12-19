import type { Metadata } from 'next';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'সংবাদ খুঁজুন',
  robots: { index: false, follow: true },
};

type Result = { id: string; title: string; slug: string; excerpt: string | null; published_at: string | null };

/** Removes characters that have a special meaning in PostgREST filters / LIKE patterns. */
function cleanTerm(raw: string) {
  return raw.replace(/[%_,()*\\]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80);
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = '' } = await searchParams;
  const term = cleanTerm(q);
  let stories: Result[] = [];

  if (supabase) {
    let query = supabase
      .from('articles')
      .select('id,title,slug,excerpt,published_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(term ? 50 : 20);
    if (term) query = query.or(`title.ilike.%${term}%,excerpt.ilike.%${term}%`);
    const { data } = await query;
    stories = (data as Result[]) || [];
  }

  return (
    <main className="content-page">
      <header>
        <Link href="/" className="brandmark">
          সাহিত্য বাংলা <b>24</b>
        </Link>
        <Link href="/">প্রচ্ছদ</Link>
      </header>
      <h1>সংবাদ খুঁজুন</h1>
      <form action="/search" className="search-form" role="search">
        <input name="q" defaultValue={term} placeholder="শিরোনাম বা বিষয় লিখুন" aria-label="সংবাদ খুঁজুন" />
        <button>খুঁজুন</button>
      </form>
      <p className="result-note">
        {term ? `“${term}” অনুসন্ধানের ফলাফল: ${stories.length.toLocaleString('bn-BD')}টি` : 'সর্বশেষ প্রকাশিত সংবাদ'}
      </p>
      {stories.map((s) => (
        <article className="search-result" key={s.id}>
          <Link href={'/article/' + s.slug}>
            <h3>{s.title}</h3>
          </Link>
          {s.excerpt && <p>{s.excerpt}</p>}
        </article>
      ))}
      {term && stories.length === 0 && <p className="empty-note">কোনো সংবাদ পাওয়া যায়নি। অন্য শব্দ দিয়ে চেষ্টা করুন।</p>}
    </main>
  );
}
