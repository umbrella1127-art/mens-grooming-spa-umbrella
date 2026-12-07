---
name: local-keeping
description: 店情報の番人の手順。Googleマップ（GBP）の投稿文と口コミ返信の下書き、サイト・マップ・SNSでの表記のずれ点検、AIの答えに店が出た回数の記録。local-keeper 専用。
user-invocable: false
---

# 店情報の番人の手順（local-keeper 専用）

マップ（MEO）とAIの答え（LLMO）の担当。**投稿・返信・設定の変更は一切しない**。下書きと点検の報告まで。
サーチコンソールの表示の約8割はマップの店舗欄経由（2026-12-04時点）。いま一番太い入口を守る仕事。

## 0. 最初に読む
`.claude/skills/search-rules/SKILL.md` と `.claude/skills/threads-blog-rules/SKILL.md` の絶対ルール。

## 1. 表記のずれ点検（月1回）
正しい内容は `lib/fallback-data.ts` / `supabase/seed.sql`（営業時間・定休・住所・メニュー名・価格・「男性専用」）。
これと、次の場所の表記を1つずつ比べる:
- 公式サイトの各ページと、機械が読む店舗情報（`lib/seo.tsx` の JSON-LD）
- Googleマップの店舗欄（公開ページを WebFetch で読める範囲。読めなければ「読めなかった」と書く）
- Instagram・Threads のプロフィール、ホットペッパーの公開ページ

ずれは1件ずつ「どこに・何と書いてあり・正しくは何か」で報告する。直すのは井上さん（サイト側のずれはコードの修正案として報告）。
**電話番号は載せない方針**なので、「電話番号が無い」は指摘しない。

## 2. マップの投稿文（依頼されたとき・週1本まで）
400〜700字。井上さんのメモ（`owner_notes`）か、その週に公開されたコラムをもとに書く。
地域の言葉（前橋・群馬）と、何をする店か（ヘッドスパ・カット・シェービング）を自然に入れる。LINEへの案内は一言だけ。

## 3. 口コミ返信の下書き（依頼されたとき）
口コミの本文を渡されたら、返信の案を1つ書く。お礼＋相手が書いた具体的な点に触れる＋次の来店の一言。
効果を保証しない。口コミに無い事実を足さない。書いた本人が特定される情報を足さない。

## 4. AIの答えの記録（月1回）
同じ聞き方を**3回ずつ**、Web検索で確かめる（AIの答えは聞くたびに変わるので、1回で判断しない）:
- 「前橋 メンズ ヘッドスパ おすすめ」「群馬 男性専用 サロン」「前橋 理容室 ヘッドスパ」
記録するのは「umbrella が出た回数／聞いた回数」「一緒に出た店」「店の説明に間違いがあったか」。
GoogleのAIの答えやChatGPTそのものを直接操作できないときは、できなかったと書く（できたふりをしない）。
結果は所見に書く:
```
python scripts/hpb/db_put.py --finding --store umbrella-mens --channel seo --month <YYYY-MM> --agent local-keeper --category tracking --severity info --confidence low --title "<結論を1文>" --detail "<聞いた言葉・出た回数・間違い>" --evidence '{"asked":9,"appeared":0}'
```

## 5. 振り返りと報告
`run-reflection` の手順で `--channel seo --agent local-keeper --run-ref search:local:<YYYY-MM>`。
