import Link from 'next/link';
import {notFound} from 'next/navigation';
import {supabase} from '@/lib/supabase';
import ArticleViewTracker from '@/components/article-view-tracker';
export const dynamic='force-dynamic';
export const revalidate=0;
export default async function ArticlePage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 if(!supabase)notFound();
 const {data:a,error}=await supabase.from('articles').select('*').eq('slug',decodeURIComponent(slug)).eq('status','published').maybeSingle();
 if(error||!a)notFound();
 let categoryName='সংবাদ';
 if(a.category_id){const {data:cat}=await supabase.from('categories').select('name').eq('id',a.category_id).maybeSingle();if(cat?.name)categoryName=cat.name;}
 return <main className="article-page"><ArticleViewTracker articleId={a.id}/><header className="article-head"><Link href="/" className="brandmark">সাহিত্য বাংলা <b>24</b></Link><Link href="/">প্রচ্ছদ</Link></header><article><small>{categoryName} · {a.published_at?new Date(a.published_at).toLocaleDateString('bn-BD'):''}</small><h1>{a.title}</h1>{a.excerpt&&<p className="standfirst">{a.excerpt}</p>}{a.featured_image_url&&<figure><img src={a.featured_image_url} alt={a.image_caption||a.title}/>{a.image_caption&&<figcaption>{a.image_caption}{a.image_credit?' · ছবি: '+a.image_credit:''}</figcaption>}</figure>}<div className="article-body">{(a.body||'').split(/\n{2,}/).map((p:string,i:number)=><p key={i}>{p}</p>)}</div><p className="byline">প্রতিবেদক: {a.reporter_name||'সাহিত্য বাংলা 24 ডেস্ক'}{a.reporter_designation?<> · পদবী: {a.reporter_designation}</>:null} · সাহিত্য বাংলা 24</p></article></main>
}