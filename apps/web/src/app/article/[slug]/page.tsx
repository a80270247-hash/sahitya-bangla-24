import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { SITE_NAME, SITE_URL, safeDecode, summarize } from '@/lib/site';
import ArticleViewTracker from '@/components/article-view-tracker';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

type Props = { params: Promise<{ slug: string }> };

async function getArticle(rawSlug: string) {
  if (!supabase) return null;
  const { data } = await supabase
    .from('articles')
    .select('*')
    .eq('slug', safeDecode(rawSlug))
    .eq('status', 'published')
    .maybeSingle();
  return data;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return { title: 'সংবাদ পাওয়া যায়নি' };
  const description = summarize(a.excerpt || a.body);
  const url = `${SITE_URL}/article/${encodeURIComponent(a.slug)}`;
  return {
    title: a.title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'article',
      locale: 'bn_BD',
      siteName: SITE_NAME,
      title: a.title,
      description,
      url,
      publishedTime: a.published_at || undefined,
      modifiedTime: a.updated_at || undefined,
      images: a.featured_image_url ? [{ url: a.featured_image_url, alt: a.image_caption || a.title }] : undefined,
    },
    twitter: {
      card: a.featured_image_url ? 'summary_large_image' : 'summary',
      title: a.title,
      description,
      images: a.featured_image_url ? [a.featured_image_url] : undefined,
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a || !supabase) notFound();

  let categoryName = 'সংবাদ';
  let categorySlug: string | null = null;
  let related: { id: string; title: string; slug: string; featured_image_url: string | null }[] = [];

  if (a.category_id) {
    const [{ data: cat }, { data: rel }] = await Promise.all([
      supabase.from('categories').select('name,slug').eq('id', a.category_id).maybeSingle(),
      supabase
        .from('articles')
        .select('id,title,slug,featured_image_url')
        .eq('category_id', a.category_id)
        .eq('status', 'published')
        .neq('id', a.id)
        .order('published_at', { ascending: false })
        .limit(4),
    ]);
    if (cat?.name) categoryName = cat.name;
    categorySlug = cat?.slug || null;
    related = rel || [];
  }

  const url = `${SITE_URL}/article/${encodeURIComponent(a.slug)}`;
  const shareUrl = encodeURIComponent(url);
  const shareText = encodeURIComponent(a.title);
  const dateLabel = a.published_at
    ? new Date(a.published_at).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Dhaka' })
    : '';
  const paragraphs = String(a.body || '')
    .split(/\n{2,}/)
    .map((p: string) => p.trim())
    .filter(Boolean);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: a.title,
    description: summarize(a.excerpt || a.body),
    datePublished: a.published_at || undefined,
    dateModified: a.updated_at || a.published_at || undefined,
    image: a.featured_image_url ? [a.featured_image_url] : undefined,
    author: { '@type': 'Person', name: a.reporter_name || `${SITE_NAME} ডেস্ক` },
    publisher: { '@type': 'Organization', name: SITE_NAME },
    mainEntityOfPage: url,
    inLanguage: 'bn',
  };

  return (
    <main className="article-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <ArticleViewTracker articleId={a.id} />
      <header className="article-head">
        <Link href="/" className="brandmark">
          সাহিত্য বাংলা <b>24</b>
        </Link>
        <Link href="/">প্রচ্ছদ</Link>
      </header>
      <article>
        <small className="article-meta">
          {categorySlug ? <Link href={'/category/' + encodeURIComponent(categorySlug)}>{categoryName}</Link> : categoryName}
          {dateLabel ? ` · ${dateLabel}` : ''}
        </small>
        <h1>{a.title}</h1>
        {a.excerpt && <p className="standfirst">{a.excerpt}</p>}
        {a.featured_image_url && (
          <figure>
            <img src={a.featured_image_url} alt={a.image_caption || a.title} decoding="async" />
            {a.image_caption && (
              <figcaption>
                {a.image_caption}
                {a.image_credit ? ' · ছবি: ' + a.image_credit : ''}
              </figcaption>
            )}
          </figure>
        )}
        <div className="article-body">
          {paragraphs.map((p: string, i: number) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <p className="byline">
          প্রতিবেদক: {a.reporter_name || `${SITE_NAME} ডেস্ক`}
          {a.reporter_designation ? <> · {a.reporter_designation}</> : null} · {SITE_NAME}
        </p>
        <div className="share-bar" aria-label="শেয়ার করুন">
          <span>শেয়ার করুন:</span>
          <a href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`} target="_blank" rel="noopener noreferrer">
            Facebook
          </a>
          <a href={`https://wa.me/?text=${shareText}%20${shareUrl}`} target="_blank" rel="noopener noreferrer">
            WhatsApp
          </a>
          <a href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`} target="_blank" rel="noopener noreferrer">
            X
          </a>
        </div>
      </article>

      {related.length > 0 && (
        <section className="related">
          <h2>এই বিভাগের আরও খবর</h2>
          <div className="related-grid">
            {related.map((r) => (
              <Link key={r.id} href={'/article/' + r.slug} className="related-card">
                {r.featured_image_url && <img src={r.featured_image_url} alt="" loading="lazy" decoding="async" />}
                <span>{r.title}</span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
