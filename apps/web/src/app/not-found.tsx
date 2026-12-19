import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="content-page not-found">
      <header>
        <Link href="/" className="brandmark">
          সাহিত্য বাংলা <b>24</b>
        </Link>
        <Link href="/">প্রচ্ছদ</Link>
      </header>
      <h1>পেজটি পাওয়া যায়নি</h1>
      <p>আপনি যে সংবাদ বা পেজটি খুঁজছেন তা সরানো হয়েছে অথবা লিংকটি ভুল।</p>
      <p>
        <Link className="back-home" href="/">
          প্রচ্ছদে ফিরে যান »
        </Link>
      </p>
    </main>
  );
}
