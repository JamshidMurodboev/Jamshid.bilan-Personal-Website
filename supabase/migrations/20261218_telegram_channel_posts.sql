create table if not exists telegram_channel_posts (
  id uuid primary key default gen_random_uuid(),
  telegram_message_id bigint unique not null,
  telegram_chat_id bigint not null,
  text text,
  media_urls text[] default '{}',
  media_type text,
  status text not null default 'pending',
  category text,
  published_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table telegram_channel_posts enable row level security;

create policy "Service role only insert" on telegram_channel_posts
  for insert with check (false);

create policy "Published posts are public" on telegram_channel_posts
  for select using (status = 'published');

create index telegram_channel_posts_status_category on telegram_channel_posts(status, category);
create index telegram_channel_posts_published_at on telegram_channel_posts(published_at desc);
