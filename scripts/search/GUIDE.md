# 検索集客（SEO・MEO・LLMO）運用ガイド

店名を知らない人に検索で見つけてもらうための仕組み。戦略の図解は `docs/search-strategy.html`。
2026-12-04 に井上さんと決めた（担当6名・テーマは検索データから・週4本・地域は前橋を基本に広く）。

## 流れ

```
毎朝 04:30（site:daily のあと。Claude不要）
  scripts/search/collect.py → search_queries_daily / search_pages_daily / channel_metrics(seo)

週の流れ（/search-run。今は手動。定期実行は未登録）
  需要調査 → 在庫（search_topics: stock）
  編集長   → 今週の4本を選ぶ（picked）  headspa 2 / shaving 1 / hair 1
  執筆     → scripts/search/_work/article-<ID>.md
  検品     → search_reviews（合格 / 不合格＋どの文がなぜだめか）
  執筆     → sdb.py save（合格した原稿と同じものだけ）→ posts(draft) → Discord 承認依頼
  井上さん → 承認で公開

月1回
  分析（search-analyst）      → findings(channel=seo) → /admin/seo
  店情報の番人（local-keeper） → 表記のずれ・AIの答えの記録 → findings(channel=seo)
```

## 記事の型（必ず守る）

1. 題に、調べる言葉をそのまま入れる（`sdb.py` が題を確かめ、入っていなければ拒否する）
2. 本文は最初に答えを書く（検品担当が確かめる）
3. 読んだ後の行き先を、書く前に決める（テーマに `destination` が無いと登録できない）

詳しくは `.claude/skills/search-rules/SKILL.md`。

## 担当と手順書

| 担当 | ファイル | 手順書 | 書ける場所 |
|---|---|---|---|
| 編集長 | `.claude/agents/search-orchestrator.md` | `search-run` | `sdb.py pick` / `drop` |
| 需要調査 | `search-researcher.md` | `search-research` | `sdb.py add-topic` |
| 執筆 | `search-writer.md` | `search-writing` | 原稿ファイル、`sdb.py save` |
| 検品 | `search-checker.md` | `search-check` | `sdb.py review` |
| 分析 | `search-analyst.md` | `search-analysis` | 所見（channel=seo） |
| 店情報の番人 | `local-keeper.md` | `local-keeping` | 所見（channel=seo）、下書きの文章 |

名簿は `python scripts/search/roster.py`。

## よく使うコマンド

```
python scripts/search/collect.py status          # 検索データがどこまで入っているか
python scripts/search/collect.py --days 480      # 取り込み直し（さかのぼれるだけ）
python scripts/search/sdb.py context             # 在庫・今週のテーマ・検品の結果
python scripts/search/sdb.py queries --days 90 --like ヘッドスパ
python scripts/search/sdb.py pages --days 90
```

## 書き直し

- 承認前の下書き: 検品に合格した原稿を `sdb.py save ... --revise "直した理由"` で差し替える
- 公開中の記事: 井上さんが差し替えを了承したときだけ `--revise "…" --replace-published`。記事はいったん下書きに戻り、
  Discordの承認でもう一度公開される（公開ページの表示は承認の操作でしか更新されないため）
- 井上さんに確かめた店の事実は `scripts/search/owner_facts.md` に、日付と聞いた言葉つきで書き足す

## まだ無いもの（次に作る）

- 定期実行（週の流れ・月1回の分析）の登録と、`/admin/activity` の時間割（`lib/admin/activity-build.ts` の `SCHEDULE`）への追加
- 管理画面 `/admin/seo` に、貯めたデータの推移・テーマ在庫・検品の結果（不合格の理由）を出す
- 公開済みの記事の「書き直し」を承認制で反映する流れ（今は分析担当が案を出すところまで）
- 監視（`scripts/monitor/watchdog.py`）に検索データの鮮度を足す。今は取り込みに失敗すると `site:daily` の失敗として拾われる

## 守ること

- 公開は井上さんの承認だけ。担当は誰も公開しない
- Threads 発のブログ化（`threads-blog-writer`）は残してあるが、自動投稿を止めているので勝者が出ず、動いていない
- 実売上・掲載料などの数字を、コラムや公開サイトに書かない
