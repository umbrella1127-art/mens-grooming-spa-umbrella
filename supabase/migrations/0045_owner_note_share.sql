-- 井上さんのメモ（#今日の店）を、Threads以外（GBP・Instagram）にも下書きとして広げる。
-- 2026-11-22
--   1. owner_notes.shared_at / share_result: 「広げる」処理が済んだ印と、その結果（どこに出したか／見送った理由）。
--      Threads用の status（new/used/skipped）とは別に持つ（Threadsで使ったメモも GBP・Instagram に出せるように）
--   2. content_drafts.owner_note_id: どのメモから作った下書きか（同じメモから二重に作らないための鍵）
--   3. content_drafts.image_url: 下書きに添える写真（GBP投稿に貼る実写。承認画面とDiscordで見せる）
-- 書き込みは scripts/threads/owner_share.py（service_role 相当の直接接続）だけ。

alter table owner_notes add column if not exists shared_at timestamptz;
alter table owner_notes add column if not exists share_result text;

alter table content_drafts add column if not exists owner_note_id bigint references owner_notes(id) on delete set null;
alter table content_drafts add column if not exists image_url text;
create index if not exists content_drafts_owner_note_idx on content_drafts (owner_note_id) where owner_note_id is not null;

-- これより前のメモは「今日の出来事」ではないので、広げる対象から外す
update owner_notes set shared_at = now(), share_result = '対象外（仕組みを入れる前のメモ）' where shared_at is null;
