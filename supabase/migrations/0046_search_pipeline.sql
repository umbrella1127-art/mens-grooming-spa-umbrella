-- 検索集客（SEO / MEO / LLMO）の土台。戦略は docs/search-strategy.html、運用は scripts/search/GUIDE.md。
--   1. Search Console の実績を毎日ためる（画面で見るだけだと過去と比べられないため）
--   2. コラムのテーマ在庫（調べる言葉つき）
--   3. 検品の結果（不合格の理由を井上さんが読める形で残す）
-- 書き込みは scripts/search/collect.py（取り込み）と scripts/search/sdb.py（在庫・検品・下書き保存）だけ。

-- ========== Search Console 日次（検索語別） ==========
-- query='(all)' はその日のサイト全体。検索語別の合計は、Googleが伏せる語があるので全体より少なくなる。
create table if not exists search_queries_daily (
  day         date not null,
  query       text not null,
  clicks      integer not null default 0,
  impressions integer not null default 0,
  position    double precision,
  updated_at  timestamptz not null default now(),
  primary key (day, query)
);
create index if not exists search_queries_daily_query_idx on search_queries_daily (query, day);

-- ========== Search Console 日次（ページ別） ==========
create table if not exists search_pages_daily (
  day         date not null,
  page        text not null,                -- '/menu/head-spa' など（ドメインは外す。?utm_... は残す）
  clicks      integer not null default 0,
  impressions integer not null default 0,
  position    double precision,
  updated_at  timestamptz not null default now(),
  primary key (day, page)
);

-- ========== コラムのテーマ在庫 ==========
-- 型（2026-12-04 井上さん）: 題に「調べる言葉」をそのまま入れる／本文は最初に答えを書く。
-- だから「調べる言葉」「最初に書く答え」「読んだ後の行き先」が無いテーマはDBが受け付けない。
create table if not exists search_topics (
  id           bigserial primary key,
  pillar       text not null,               -- headspa(頭皮とヘッドスパ) / shaving(ヒゲ剃りと肌) / hair(40代からの髪の変化) / local(前橋・群馬で店を探す人)
  target_query text not null unique,        -- 題にそのまま入れる、調べる言葉（例: 'ヘッドスパ 頻度'）
  title_draft  text,
  answer       text not null,               -- 本文の最初に書く答え（1〜2文）
  destination  text not null,               -- 記事の最後に案内するページ（'/menu/head-spa' など）
  source       text not null,               -- search_console / suggest / owner(井上さんのメモ) / shop(店で聞かれたこと)
  evidence     jsonb not null default '{}', -- 根拠（表示回数・順位・検索窓の候補・メモのidなど）
  status       text not null default 'stock',
  drop_reason  text,
  post_id      uuid references posts(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  constraint search_topics_plan_check check (
    pillar in ('headspa', 'shaving', 'hair', 'local')
    and length(btrim(target_query)) > 0
    and length(btrim(answer)) > 0
    and destination like '/%'
    and source in ('search_console', 'suggest', 'owner', 'shop')
    and status in ('stock', 'picked', 'drafted', 'published', 'dropped')
    and (status <> 'dropped' or length(btrim(coalesce(drop_reason, ''))) > 0)
  )
);
create index if not exists search_topics_status_idx on search_topics (status, pillar);

-- ========== 検品の結果 ==========
-- 書いた担当とは別の担当が確かめる。不合格は「どの文が・なぜだめか」が1件以上ないと記録できない。
-- body_sha は検品した原稿の指紋。合格した原稿と同じものしか下書き保存できない（sdb.py save が確かめる）。
create table if not exists search_reviews (
  id         bigserial primary key,
  topic_id   bigint not null references search_topics(id) on delete cascade,
  verdict    text not null,
  summary    text not null,
  issues     jsonb not null default '[]',   -- [{ "quote": "問題の文", "rule": "どの決まりか", "reason": "なぜだめか" }]
  body_sha   text not null,
  checker    text not null default 'search-checker',
  created_at timestamptz not null default now(),
  constraint search_reviews_check check (
    verdict in ('pass', 'fail')
    and length(btrim(summary)) > 0
    and (verdict = 'pass' or jsonb_array_length(issues) > 0)
  )
);
create index if not exists search_reviews_topic_idx on search_reviews (topic_id, created_at desc);

-- ========== 権限（管理画面は読むだけ） ==========
do $$
declare t text;
begin
  foreach t in array array['search_queries_daily', 'search_pages_daily', 'search_topics', 'search_reviews'] loop
    execute format('alter table %I enable row level security', t);
    execute format('drop policy if exists %I on %I', t || '_select_authenticated', t);
    execute format('create policy %I on %I for select to authenticated using (true)', t || '_select_authenticated', t);
  end loop;
end $$;
