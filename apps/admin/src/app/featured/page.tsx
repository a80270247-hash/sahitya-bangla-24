'use client';
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

type Row = { id: string; title: string; is_featured: boolean; is_breaking: boolean; published_at: string | null };

export default function FeaturedControl() {
  const [rows, setRows] = useState<Row[]>([]);
  const [msg, setMsg] = useState('লোড হচ্ছে…');
  const [busyId, setBusyId] = useState<string | null>(null);

  async function load() {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setMsg('আগে অ্যাডমিন প্যানেলে লগইন করুন।');
      return;
    }
    const { data, error } = await supabase
      .from('articles')
      .select('id,title,is_featured,is_breaking,published_at')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .limit(100);
    if (error) {
      setMsg(error.message);
      return;
    }
    setRows((data as Row[]) || []);
    setMsg((data || []).length ? '' : 'এখনো কোনো প্রকাশিত নিউজ নেই।');
  }

  useEffect(() => {
    void load();
  }, []);

  async function toggle(row: Row, field: 'is_featured' | 'is_breaking') {
    setBusyId(row.id);
    setMsg('');
    const value = !row[field];
    const { error } = await supabase.from('articles').update({ [field]: value }).eq('id', row.id);
    if (error) {
      setMsg('পরিবর্তন হয়নি — শুধু Super Admin এটি করতে পারেন। (' + error.message + ')');
    } else {
      setRows((list) => list.map((r) => (r.id === row.id ? { ...r, [field]: value } : r)));
    }
    setBusyId(null);
  }

  return (
    <main className="panel" style={{ maxWidth: 850, margin: '30px auto', padding: 28 }}>
      <h1>ব্রেকিং ও শীর্ষ সংবাদ নিয়ন্ত্রণ</h1>
      <p>
        “শীর্ষ সংবাদ” চালু করা সর্বশেষ নিউজটি হোমপেজের বড় লিড হিসেবে দেখাবে। “ব্রেকিং” চালু করা নিউজ উপরের চলমান ব্রেকিং বারে যাবে।
      </p>
      {msg && <p className="notice">{msg}</p>}
      {rows.map((r) => (
        <article className="entry" key={r.id}>
          <div>
            <b>{r.title}</b>
            <time>{r.published_at ? new Date(r.published_at).toLocaleString('bn-BD') : ''}</time>
          </div>
          <div className="actions">
            <button type="button" disabled={busyId === r.id} onClick={() => toggle(r, 'is_featured')}>
              {r.is_featured ? '★ শীর্ষ সংবাদ (বন্ধ করুন)' : '☆ শীর্ষ সংবাদ করুন'}
            </button>
            <button type="button" disabled={busyId === r.id} onClick={() => toggle(r, 'is_breaking')}>
              {r.is_breaking ? 'ϟ ব্রেকিং (বন্ধ করুন)' : 'ব্রেকিং করুন'}
            </button>
          </div>
        </article>
      ))}
      <a href="/">অ্যাডমিন প্যানেলে ফিরুন</a>
    </main>
  );
}
