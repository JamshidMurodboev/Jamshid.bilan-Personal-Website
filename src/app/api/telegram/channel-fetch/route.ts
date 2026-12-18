import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN!;
const CHANNEL_SECRET = process.env.TELEGRAM_CHANNEL_SECRET || '';
const WEBHOOK_URL_BASE = process.env.NEXT_PUBLIC_APP_URL || 'https://jamshidbilan.uz';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

async function tg(method: string, body?: object) {
  const res = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  return res.json();
}

export async function POST(req: NextRequest) {
  if (!req.cookies.get('admin_logged_in')?.value) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { limit = 100 } = await req.json();
  const maxLimit = Math.min(Number(limit), 500);

  // 1. Temporarily remove webhook so getUpdates works
  await tg('deleteWebhook', { drop_pending_updates: false });

  // 2. Fetch updates in batches of 100
  let allPosts: object[] = [];
  let offset = 0;

  while (allPosts.length < maxLimit) {
    const batchSize = Math.min(100, maxLimit - allPosts.length);
    const result = await tg('getUpdates', {
      offset,
      limit: batchSize,
      allowed_updates: ['channel_post'],
      timeout: 0,
    });

    if (!result.ok || !result.result?.length) break;

    const channelPosts = result.result.filter((u: any) => u.channel_post);
    allPosts = [...allPosts, ...channelPosts];
    offset = result.result[result.result.length - 1].update_id + 1;

    // If fewer results than requested, we've hit the end
    if (result.result.length < batchSize) break;
  }

  // 3. Re-set webhook
  await tg('setWebhook', {
    url: `${WEBHOOK_URL_BASE}/api/telegram/channel`,
    secret_token: CHANNEL_SECRET,
    allowed_updates: ['channel_post'],
  });

  // 4. Save to DB
  let saved = 0;
  let skipped = 0;

  for (const update of allPosts) {
    const u = update as any;
    const post = u.channel_post;
    if (!post) continue;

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

    if (!text && mediaUrls.length === 0) { skipped++; continue; }

    const { error } = await supabase.from('telegram_channel_posts').upsert({
      telegram_message_id: post.message_id,
      telegram_chat_id: post.chat?.id,
      text,
      media_urls: mediaUrls,
      media_type: mediaType,
      status: 'pending',
    }, { onConflict: 'telegram_message_id' });

    if (!error) saved++;
    else skipped++;
  }

  return NextResponse.json({ ok: true, fetched: allPosts.length, saved, skipped });
}
