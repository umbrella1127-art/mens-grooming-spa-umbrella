-- Instagram 投稿の台帳（段階1: スクリプトが画像とキャプションを作り、Discord承認→井上さんがアプリから手動投稿）。
-- 設計は scripts/instagram/PLAN.md §3 §4。画像は scripts/instagram/make_post.py が固定テンプレート（墨）で作る。
-- 2026-10-16
--   1. instagram_posts: 投稿の台帳。Threadsの threads_trials と同じ役割
--   2. content_drafts.channel_type に 'instagram' を足す
--   3. content_drafts.instagram_post_id: 既存の承認基盤（Discordボタン／管理画面 /admin/approvals）を使い回す
--
-- image_source は 'template_only'（文字カード）と 'owner_photo'（井上さんの実写を差し込んだカード）の2つだけ。
-- 写真そのものを生成AIで作ることはしない（店・人・道具が実在しない形で描かれ、店舗の事実の捏造になるため）。

create table if not exists instagram_posts (
  id               bigint generated always as identity primary key,
  scheduled_for    timestamptz,
  topic_id         bigint references threads_topics(id) on delete set null,
  trial_id         bigint references threads_trials(id) on delete set null,
  owner_note_id    bigint references owner_notes(id) on delete set null,
  template         text not null default 'text' check (template in ('text', 'photo', 'list')),
  phrase           text not null check (char_length(phrase) between 1 and 15),
  items            jsonb,                      -- list型の3項目（text/photo型は null）
  caption          text not null check (char_length(caption) <= 2200),
  image_url        text,                       -- 文字入れ後の公開URL（site-images/instagram/...jpg）
  source_image_url text,                       -- 元写真のURL（photo型のみ）
  image_source     text not null default 'template_only' check (image_source in ('template_only', 'owner_photo')),
  status           text not null default 'draft'
                   check (status in ('draft', 'pending_approval', 'approved', 'posted', 'failed', 'skipped')),
  ig_media_id      text,
  permalink        text,
  posted_at        timestamptz,
  predicted_note   text,                       -- 「なぜこの写真とフレーズか」（振り返り用）
  created_at       timestamptz not null default now(),
  -- 写真型は元写真のURLが無いと作れない
  constraint instagram_posts_photo_source_required check (image_source <> 'owner_photo' or source_image_url is not null)
);
create index if not exists instagram_posts_status_idx on instagram_posts (status, created_at desc);

alter table instagram_posts enable row level security;
drop policy if exists instagram_posts_select_authenticated on instagram_posts;
create policy instagram_posts_select_authenticated on instagram_posts
  for select to authenticated using (true);
-- 書き込みは service_role（Discord連携・make_post.py）だけ

alter table content_drafts drop constraint if exists content_drafts_channel_type_check;
alter table content_drafts add constraint content_drafts_channel_type_check
  check (channel_type in ('threads', 'blog', 'gbp', 'instagram'));

alter table content_drafts add column if not exists instagram_post_id bigint references instagram_posts(id) on delete cascade;
create index if not exists content_drafts_instagram_idx on content_drafts (instagram_post_id) where instagram_post_id is not null;
