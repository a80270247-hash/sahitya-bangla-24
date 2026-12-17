import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'সাহিত্য বাংলা 24 | সত্যের পথে, সবসময়', description: 'দেশ-বিদেশের সর্বশেষ সংবাদ, বিশ্লেষণ ও প্রতিবেদন।' };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="bn"><body>{children}</body></html>; }
