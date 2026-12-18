import Link from 'next/link';
import type { TelegramChannelPost } from '@/lib/supabase/types';

const CATEGORY_LABELS: Record<string, string> = {
  news: 'Yangiliklar',
  scholarships: 'Grantlar',
  results: 'Natijalar',
  services: 'Xizmatlar',
};

export default function TelegramPostCard({
  post,
  locale,
}: {
  post: TelegramChannelPost;
  locale: string;
}) {
  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString('uz-UZ', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';

  const categoryLabel = post.category ? CATEGORY_LABELS[post.category] : null;

  return (
    <Link
      href={`/${locale}/tg/${post.id}`}
      className="group block bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-5 flex flex-col gap-3 hover:border-teal-300 dark:hover:border-teal-700 hover:shadow-md transition-all"
    >
      <div className="flex items-center gap-2 flex-wrap">
        <svg className="w-4 h-4 text-[#2AABEE] shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L8.32 13.617l-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.828.942z" />
        </svg>
        <span className="text-xs text-[#2AABEE] font-medium">Telegram kanalidan</span>
        {categoryLabel && (
          <span className="text-xs bg-teal-50 dark:bg-teal-900/20 text-teal-700 dark:text-teal-300 px-2 py-0.5 rounded-full">
            {categoryLabel}
          </span>
        )}
        <span className="text-xs text-gray-400 ml-auto">{date}</span>
      </div>

      {post.text && (
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap line-clamp-6 group-hover:text-gray-900 dark:group-hover:text-gray-100 transition-colors">
          {post.text}
        </p>
      )}

      {post.media_urls && post.media_urls.length > 0 && post.media_type === 'photo' && (
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <span>📷</span><span>Rasm ilova qilingan</span>
        </div>
      )}

      <span className="text-xs text-teal-600 dark:text-teal-400 font-medium group-hover:underline">
        To'liq o'qish →
      </span>
    </Link>
  );
}
