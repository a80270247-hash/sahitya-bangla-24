import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { SITE_NAME } from '@/lib/site';

export const dynamic = 'force-dynamic';

type Story = {
  id: string;
  title: string;
  slug: string;
  excerpt?: string | null;
  featured_image_url?: string | null;
  published_at?: string | null;
  is_featured?: boolean;
  is_breaking?: boolean;
  category?: { name: string } | null;
};
type Category = { name: string; slug: string };
type Brand = Record<string, string>;

async function getStories(): Promise<Story[]> {
  if (!supabase) return [];
  const { data } = await supabase
    .from('articles')
    .select('id,title,slug,excerpt,featured_image_url,published_at,is_featured,is_breaking,category:categories(name)')
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(40);
  return (data as unknown as Story[]) || [];
}

async function getCategories(): Promise<Category[]> {
  if (!supabase) return [];
  const { data } = await supabase.from('categories').select('name,slug').eq('is_active', true).order('sort_order');
  return (data as Category[]) || [];
}

async function getBrand(): Promise<Brand> {
  if (!supabase) return {};
  const { data } = await supabase.from('site_settings').select('setting_key,setting_value');
  const brand: Brand = {};
  for (const row of (data as { setting_key: string; setting_value: string | null }[]) || []) {
    brand[row.setting_key] = row.setting_value || '';
  }
  return brand;
}

/** Ids of the most-read articles of the last 7 days (needs the popular_article_ids SQL function; falls back silently). */
async function getPopularIds(): Promise<string[]> {
  if (!supabase) return [];
  const { data, error } = await supabase.rpc('popular_article_ids', { p_limit: 5 });
  if (error || !Array.isArray(data)) return [];
  return (data as { id: string }[]).map((row) => row.id);
}

function formatDate(value?: string | null) {
  if (!value) return '';
  return new Intl.DateTimeFormat('bn-BD', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'Asia/Dhaka',
  }).format(new Date(value));
}

function Photo({ story, className = '', eager = false }: { story: Story; className?: string; eager?: boolean }) {
  return story.featured_image_url ? (
    <img className={className} src={story.featured_image_url} alt={story.title} loading={eager ? 'eager' : 'lazy'} decoding="async" />
  ) : (
    <div className={'photo-placeholder ' + className}>{SITE_NAME}</div>
  );
}

function StoryLink({ story }: { story: Story }) {
  return <Link href={'/article/' + story.slug}>{story.title}</Link>;
}

/** A "recent / special / editorial" column. Renders nothing when there is nothing to show. */
function NewsBlock({ title, stories }: { title: string; stories: Story[] }) {
  if (stories.length === 0) return null;
  return (
    <div className="news-block">
      <div className="ribbon-title">
        <h2>{title}</h2>
        <Link href="/search">আরও দেখুন »</Link>
      </div>
      {stories.map((s) => (
        <article className="horizontal-story" key={s.id}>
          <Link href={'/article/' + s.slug}>
            <Photo story={s} />
          </Link>
          <div>
            <StoryLink story={s} />
            <small>◷　{formatDate(s.published_at)}</small>
          </div>
        </article>
      ))}
    </div>
  );
}

export default async function Home() {
  const [stories, categories, brand, popularIds] = await Promise.all([
    getStories(),
    getCategories(),
    getBrand(),
    getPopularIds(),
  ]);

  const lead = stories.find((s) => s.is_featured) || stories[0];
  const others = stories.filter((s) => s.id !== lead?.id);
  const side = others.slice(0, 4);
  const breaking = stories.filter((s) => s.is_breaking).slice(0, 6);
  const tickerStories = breaking.length ? breaking : stories.slice(0, 5);
  const recent = stories.slice(0, 4);
  const special = stories.filter((s) => s.category?.name === 'বিশেষ প্রতিবেদন').slice(0, 3);
  const editorial = stories.filter((s) => s.category?.name === 'মতামত' || s.category?.name === 'সম্পাদকীয়').slice(0, 3);

  const popularFromViews = popularIds
    .map((id) => stories.find((s) => s.id === id))
    .filter((s): s is Story => Boolean(s));
  const popular = popularFromViews.length ? popularFromViews : stories.slice(0, 5);
  const popularTitle = popularFromViews.length ? 'জনপ্রিয় সংবাদ' : 'শীর্ষ সংবাদ';

  const now = new Date();
  const date = new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Dhaka',
  }).format(now);
  const time = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'Asia/Dhaka' }).format(now);

  const logo = brand.logo_url || '/brand/sahitya-bangla-logo.svg';
  const banner = brand.banner_url || '/brand/header-banner.svg';

  return (
    <main className="news-site">
      <div className="topbar">
        <div className="topbar-inner">
          <div className="top-meta">
            <span className="top-date">▦　{date}</span>
            <span className="top-time">◷　{time}</span>
            <span className="location">●　Dhaka, Bangladesh</span>
          </div>
          <div className="top-actions">
            <div className="socials">
              {brand.facebook_url && (
                <a aria-label="Facebook" href={brand.facebook_url} target="_blank" rel="noopener noreferrer">
                  {brand.facebook_icon_url ? <img src={brand.facebook_icon_url} alt="Facebook" /> : <span className="social-fallback">f</span>}
                </a>
              )}
              {brand.youtube_url && (
                <a aria-label="YouTube" href={brand.youtube_url} target="_blank" rel="noopener noreferrer">
                  {brand.youtube_icon_url ? <img src={brand.youtube_icon_url} alt="YouTube" /> : <span className="social-fallback">YT</span>}
                </a>
              )}
            </div>
            <Link className="top-search" href="/search" aria-label="সার্চ">
              ⌕
            </Link>
            <a className="staff-panel-btn" href="https://sahityabangla24-admin.vercel.app" target="_blank" rel="noopener noreferrer">
              স্টাফ প্যানেল
            </a>
          </div>
        </div>
      </div>

      <header className="masthead-v2">
        <Link href="/" className="brand-v2">
          <img src={logo} alt={SITE_NAME} />
        </Link>
        <Link href="/" className="banner-v2">
          <img src={banner} alt={`সত্যের সন্ধানে, মানুষের পাশে — ${SITE_NAME}`} />
        </Link>
      </header>

      <nav className="main-nav" aria-label="প্রধান মেনু">
        <div className="nav-inner">
          <Link className="nav-home" href="/">
            ⌂　হোম
          </Link>
          {categories.map((c) => (
            <Link key={c.slug} href={'/category/' + encodeURIComponent(c.slug)}>
              {c.name}
            </Link>
          ))}
          <Link href="/search">সার্চ　⌕</Link>
        </div>
      </nav>

      {tickerStories.length > 0 && (
        <div className="breaking-v2">
          <b>ϟ　ব্রেকিং নিউজ</b>
          <div>
            {tickerStories.map((s) => (
              <span key={s.id}>
                »　<StoryLink story={s} />
              </span>
            ))}
          </div>
        </div>
      )}

      {lead ? (
        <section className="lead-layout">
          <Link href={'/article/' + lead.slug} className="lead-story">
            <Photo story={lead} eager />
            <div className="lead-shade">
              <span className="tag">{lead.category?.name || 'শীর্ষ সংবাদ'}</span>
              <h1>{lead.title}</h1>
              {lead.excerpt && <p>{lead.excerpt}</p>}
              <b className="read-btn">বিস্তারিত পড়ুন »</b>
            </div>
          </Link>

          {side.length > 0 && (
            <div className="side-stories">
              {side.map((s) => (
                <article key={s.id}>
                  <Link href={'/article/' + s.slug} className="side-photo">
                    <Photo story={s} />
                  </Link>
                  <div>
                    <StoryLink story={s} />
                    <small>◷　{formatDate(s.published_at)}</small>
                  </div>
                </article>
              ))}
            </div>
          )}

          <aside className="popular">
            <h2>▥　{popularTitle}</h2>
            {popular.map((s, i) => (
              <article key={s.id}>
                <span>{(i + 1).toLocaleString('bn-BD')}</span>
                <StoryLink story={s} />
              </article>
            ))}
            <Link className="more-popular" href="/search">
              আরও খবর দেখুন »
            </Link>
          </aside>
        </section>
      ) : (
        <section className="no-news">
          <h1>{SITE_NAME}</h1>
          <p>এখনো কোনো সংবাদ প্রকাশিত হয়নি। অ্যাডমিন প্যানেল থেকে সংবাদ প্রকাশ হলে এখানে দেখানো হবে।</p>
        </section>
      )}

      {categories.length > 0 && (
        <section className="category-tiles" aria-label="বিভাগসমূহ">
          {categories.map((c) => (
            <Link key={c.slug} href={'/category/' + encodeURIComponent(c.slug)}>
              <b>{c.name}</b>
            </Link>
          ))}
        </section>
      )}

      <section className="lower-layout">
        <NewsBlock title="সাম্প্রতিক সংবাদ" stories={recent} />
        <NewsBlock title="বিশেষ প্রতিবেদন" stories={special} />
        <NewsBlock title="সম্পাদকীয়" stories={editorial} />
      </section>

      <footer className="footer-v2">
        <img src={logo} alt={SITE_NAME} />
        <p>সত্যের সন্ধানে, মানুষের পাশে</p>
        <nav className="footer-links" aria-label="ফুটার মেনু">
          <Link href="/">হোম</Link>
          <Link href="/search">সংবাদ খুঁজুন</Link>
          {categories.slice(0, 6).map((c) => (
            <Link key={c.slug} href={'/category/' + encodeURIComponent(c.slug)}>
              {c.name}
            </Link>
          ))}
        </nav>
        <small>© {now.getFullYear()} {SITE_NAME} · সর্বস্বত্ব সংরক্ষিত</small>
      </footer>
    </main>
  );
}
