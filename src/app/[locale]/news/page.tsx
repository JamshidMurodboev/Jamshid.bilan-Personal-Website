import type { Metadata } from 'next';
import { setRequestLocale, getTranslations } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';

export async function generateMetadata({ params: { locale } }: { params: { locale: string } }): Promise<Metadata> {
  const titles: Record<string, string> = {
    uz: "Yangiliklar — Jamshid Murodboev",
    ru: "Новости — Jamshid Murodboev",
    en: "News — Jamshid Murodboev",
  };
  const descriptions: Record<string, string> = {
    uz: "Xorijda tahsil olish bo'yicha eng so'nggi yangiliklar va grantlar haqida ma'lumot.",
    ru: "Последние новости и гранты для обучения за рубежом.",
    en: "Latest news and grants for studying abroad.",
  };
  return { title: titles[locale] ?? titles.uz, description: descriptions[locale] ?? descriptions.uz };
}
import NewsCard from '@/components/news/NewsCard';
import PageNav from '@/components/shared/PageNav';
import type { NewsPost, TelegramChannelPost } from '@/lib/supabase/types';
import AuthGuard from '@/components/auth/AuthGuard';
import TelegramPostCard from '@/components/telegram/TelegramPostCard';

const SAMPLE_NEWS: NewsPost[] = [
  { id: '1', title_uz: 'Turkiye Burslari 2025 arizalari boshlandi', body_uz: "Turkiye Burslari 2025-yil arizalarini qabul qilishni boshladi. Muddatlarni o'tkazib yubormang.", published: true, published_at: '2024-12-01T00:00:00Z', created_at: '2024-12-01T00:00:00Z', updated_at: '2024-12-01T00:00:00Z' },
];

export default async function NewsPage({ params: { locale } }: { params: { locale: string } }) {
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: 'nav' });

  let news: NewsPost[] = SAMPLE_NEWS;
  let tgPosts: TelegramChannelPost[] = [];
  try {
    const supabase = createClient();
    const [newsRes, tgRes] = await Promise.all([
      supabase.from('news_posts').select('*').eq('published', true).order('published_at', { ascending: false }),
      supabase.from('telegram_channel_posts').select('*').eq('status', 'published').eq('category', 'news').order('published_at', { ascending: false }).limit(20),
    ]);
    if (!newsRes.error && newsRes.data && newsRes.data.length > 0) news = newsRes.data as NewsPost[];
    if (!tgRes.error && tgRes.data) tgPosts = tgRes.data as TelegramChannelPost[];
  } catch {}

  return (
    <AuthGuard>
    <div className="min-h-screen bg-[#f0f9f8] dark:bg-[#0d1117] py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <PageNav backHref={`/${locale}#news`} />
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">{t('news')}</h1>
        <div className="grid gap-6 sm:grid-cols-2">
          {news.map((n) => <NewsCard key={n.id} post={n} locale={locale} />)}
        </div>
        {tgPosts.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <svg className="w-5 h-5 text-[#2AABEE]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L8.32 13.617l-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.828.942z"/>
              </svg>
              Telegram kanalidan
            </h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {tgPosts.map(p => <TelegramPostCard key={p.id} post={p} locale={locale} />)}
            </div>
          </div>
        )}
      </div>
    </div>
    </AuthGuard>
  );
}
