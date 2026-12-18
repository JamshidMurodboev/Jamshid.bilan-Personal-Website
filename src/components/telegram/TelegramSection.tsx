'use client'

import { useEffect, useState } from 'react'
import TelegramPostCard from './TelegramPostCard'
import type { TelegramChannelPost } from '@/lib/supabase/types'
import { createClient } from '@/lib/supabase/client'

export default function TelegramSection({ category, locale = 'uz' }: { category: 'news' | 'scholarships' | 'results' | 'services'; locale?: string }) {
  const [posts, setPosts] = useState<TelegramChannelPost[]>([])

  useEffect(() => {
    createClient()
      .from('telegram_channel_posts')
      .select('*')
      .eq('status', 'published')
      .eq('category', category)
      .order('published_at', { ascending: false })
      .limit(20)
      .then(({ data, error }) => {
        if (error) console.error('[TelegramSection]', error.message)
        if (data && data.length > 0) setPosts(data as TelegramChannelPost[])
      })
  }, [category])

  if (posts.length === 0) return null

  return (
    <div className="mt-12">
      <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
        <svg className="w-5 h-5 text-[#2AABEE]" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12L8.32 13.617l-2.96-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.828.942z"/>
        </svg>
        Telegram kanalidan
      </h2>
      <div className="grid gap-6 sm:grid-cols-2">
        {posts.map(p => <TelegramPostCard key={p.id} post={p} locale={locale} />)}
      </div>
    </div>
  )
}
