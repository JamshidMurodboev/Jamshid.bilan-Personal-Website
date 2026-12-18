import type { TelegramChannelPost } from '@/lib/supabase/types';

export default function TelegramPostCard({ post }: { post: TelegramChannelPost }) {
  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString('uz-UZ', { day: 'numeric', month: 'long', year: 'numeric' })
    : '';

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 p-5 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <svg className="w-4 h-4 text-[#2AABEE] shrink-0" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L8.32 13.617l-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.828.942z"/>
        </svg>
        <span className="text-xs text-[#2AABEE] font-medium">Telegram kanalidan</span>
        <span className="text-xs text-gray-400 ml-auto">{date}</span>
      </div>

      {post.text && (
        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap line-clamp-6">
          {post.text}
        </p>
      )}

      {post.media_urls && post.media_urls.length > 0 && post.media_type === 'photo' && (
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <span>📷</span><span>Rasm ilova qilingan</span>
        </div>
      )}
    </div>
  );
}
