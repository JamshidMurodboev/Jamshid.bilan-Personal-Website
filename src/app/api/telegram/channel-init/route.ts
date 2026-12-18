import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(req: NextRequest) {
  const cookieStore = await cookies();
  if (cookieStore.get('admin_logged_in')?.value !== 'true') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN!;
  const CHANNEL_SECRET = process.env.TELEGRAM_CHANNEL_SECRET || '';
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || `https://${req.headers.get('host')}`;
  const webhookUrl = `${baseUrl}/api/telegram/channel`;

  const response = await fetch(
    `https://api.telegram.org/bot${BOT_TOKEN}/setWebhook`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: webhookUrl,
        secret_token: CHANNEL_SECRET,
        allowed_updates: ['channel_post'],
      }),
    }
  );

  const result = await response.json();
  return NextResponse.json({ webhookUrl, result });
}
