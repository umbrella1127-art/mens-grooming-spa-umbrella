---
name: search-research
description: 検索集客の需要調査の手順。サーチコンソール・検索窓の候補・井上さんのメモから「調べる言葉つきのテーマ」を在庫（search_topics）に足す。search-researcher 専用。
user-invocable: false
---

# 需要調査の手順（search-researcher 専用）

「何を書くか」ではなく「何が調べられているか」を持ってくる。記事は書かない。

## 0. 最初に読む
1. `.claude/skills/search-rules/SKILL.md`
2. `python scripts/search/sdb.py context`（検索データが古いと出たら、調査せず「取り込みが止まっている」と報告して終わる）

## 1. 在庫を数える
柱ごとに、在庫（stock）が **週の本数の3週分**（headspa 6・shaving 3・hair 3）に足りない柱だけ補充する。足りていれば何もしない。

## 2. 調べる言葉を集める（根拠の強い順）
1. **サーチコンソール**: `python scripts/search/sdb.py queries --days 90 --like <語>`
   - 表示はあるのに順位が低い言葉（11位以下）＝ 答える記事が弱いか無い。ここが一番の狙い目
   - 店名・地名＋業種の言葉（前橋 メンズカット 等）は `local` の柱。コラムにしないので、在庫には入れず報告に書く
2. **検索窓の候補**: 柱の言葉（頭皮 かゆい／ヘッドスパ／青髭／白髪 40代 など）をWeb検索し、関連する質問・候補の言葉を拾う
3. **井上さんのメモ・店で聞かれたこと**: `python scripts/threads/tdb.py "select id, posted_at::date, left(raw_text,200) from owner_notes order by posted_at desc limit 20"`。お客様に実際に聞かれた質問は、調べる言葉に言い直して使う

## 3. 重複を確かめる
`python scripts/search/sdb.py posts` で既存の記事の題を見る。**同じ疑問に答える記事がすでにあれば在庫に入れない**。
その記事の順位が低いなら「書き直しの候補」として報告に書く（分析担当が拾う）。

## 4. 在庫に入れる
```
python scripts/search/sdb.py add-topic --pillar headspa --query "ヘッドスパ 頻度" --answer "最初に書く答え（1〜2文。確かめた内容だけ）" --destination menu/head-spa --source search_console --title "題の案（調べる言葉を全部入れる）" --evidence '{"impressions":5,"position":61,"days":90}'
```
- `--destination` は先頭の `/` を付けずに書く（`menu/head-spa`）。Git Bash が `/menu/…` をWindowsのパスに書き換えてしまうため。保存時に `/menu/head-spa` にそろう
- `--query` は実際に打たれる形のまま（言い換えない）。1テーマ1つ
- `--answer` を書けないテーマは入れない（答えが言い切りになる・確かめられない話は、そもそも書けない）
- `--evidence` に数字か出所を必ず入れる（検索窓の候補なら `{"suggest":["…","…"]}`、メモなら `{"owner_note_id":12}`）

## 5. 振り返りと報告
`run-reflection` の手順で `--channel seo --agent search-researcher --run-ref search:research:<日付>`。
報告: 足したテーマ（柱・調べる言葉・根拠）、入れなかった理由、書き直しの候補、`local` 向けに見つけた言葉。
