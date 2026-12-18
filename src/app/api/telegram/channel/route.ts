import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const CHANNEL_SECRET = process.env.TELEGRAM_CHANNEL_SECRET || '';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  const secret = req.headers.get('x-telegram-bot-api-secret-token');
  if (CHANNEL_SECRET && secret !== CHANNEL_SECRET) {
    return NextResponse.json({ ok: false }, { status: 403 });
  }

  const body = await req.json();
  const post = body?.channel_post;
  if (!post) return NextResponse.json({ ok: true });

  const messageId: number = post.message_id;
  const chatId: number = post.chat?.id;
  const text: string = post.text || post.caption || '';

  let mediaUrls: string[] = [];
  let mediaType: string | null = null;

  if (post.photo) {
    mediaType = 'photo';
    const largest = post.photo[post.photo.length - 1];
    mediaUrls = [`tg://file_id:${largest.file_id}`];
  } else if (post.video) {
    mediaType = 'video';
    mediaUrls = [`tg://file_id:${post.video.file_id}`];
  } else if (post.document) {
    mediaType = 'document';
    mediaUrls = [`tg://file_id:${post.document.file_id}`];
  }

  if (!text && mediaUrls.length === 0) {
    return NextResponse.json({ ok: true });
  }

  await supabase.from('telegram_channel_posts').upsert({
    telegram_message_id: messageId,
    telegram_chat_id: chatId,
    text,
    media_urls: mediaUrls,
    media_type: mediaType,
    status: 'pending',
  }, { onConflict: 'telegram_message_id' });

  return NextResponse.json({ ok: true });
}
