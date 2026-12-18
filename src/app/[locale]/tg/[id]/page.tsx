import { notFound } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { createClient } from '@/lib/supabase/server';
import PageNav from '@/components/shared/PageNav';

const CATEGORY_LABELS: Record<string, string> = {
  news: 'Yangiliklar',
  scholarships: 'Grantlar',
  results: 'Natijalar',
  services: 'Xizmatlar',
};

const CATEGORY_HREFS: Record<string, string> = {
  news: 'news',
  scholarships: 'scholarships',
  results: 'results',
  services: 'services',
};

export default async function TelegramPostPage({
  params: { locale, id },
}: {
  params: { locale: string; id: string };
}) {
  setRequestLocale(locale);

  const supabase = createClient();
  const { data: post, error } = await supabase
    .from('telegram_channel_posts')
    .select('*')
    .eq('id', id)
    .eq('status', 'published')
    .single();

  if (error || !post) notFound();

  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString('uz-UZ', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '';

  const categoryLabel = post.category ? CATEGORY_LABELS[post.category] : null;
  const backHref = post.category ? `/${locale}/${CATEGORY_HREFS[post.category]}` : `/${locale}`;

  return (
    <div className="min-h-screen bg-[#f0f9f8] dark:bg-[#0d1117] py-12">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        <PageNav backHref={backHref} />

        <article className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 sm:p-8 mt-4">
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-[#2AABEE]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L8.32 13.617l-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.828.942z" />
              </svg>
              <span className="text-sm text-[#2AABEE] font-medium">Telegram kanalidan</span>
            </div>
            {categoryLabel && (
              <span className="text-xs bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 px-2.5 py-1 rounded-full font-medium">
                {categoryLabel}
              </span>
            )}
            <span className="text-xs text-gray-400 ml-auto">{date}</span>
          </div>

          {/* Content */}
          {post.text && (
            <p className="text-base text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap">
              {post.text}
            </p>
          )}

          {post.media_urls?.length > 0 && post.media_type === 'photo' && (
            <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
              <span>📷</span><span>Rasm Telegram kanalida mavjud</span>
            </div>
          )}
        </article>
      </div>
    </div>
  );
}
