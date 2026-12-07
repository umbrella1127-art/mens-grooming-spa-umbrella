---
name: search-analysis
description: 検索の月次分析の手順。貯めたサーチコンソールとGA4から、題を直す記事・案内を直す記事・重なっている記事・メニューページの伸びしろを所見（findings, channel=seo）に書く。search-analyst 専用。
user-invocable: false
---

# 検索の月次分析の手順（search-analyst 専用）

読むだけ。記事やページは直さない（直す案を出す。決めるのは井上さん）。
一人運営のオーナーが読む。結論を先に、平易に、短く。「インプレッション」は「表示」、「CTR」は「表示のうちクリックされた割合」と書く。

## 0. 最初に読む
1. `.claude/skills/search-rules/SKILL.md`
2. `python scripts/search/sdb.py context`（データが古いと出たら、分析せず報告して終わる）

## 1. 見る順番
1. **全体**: 直近28日と前の28日（context）。下がっていたら、慌てず原因を分ける
   - 去年の同じ時期も下がっていたか（データが1年たまるまでは「比べられない」と書く）
   - 下がった言葉は季節の言葉か（冬 頭皮 など）→ 季節ならそのまま続ける
   - 特定の記事だけ下がったか → その記事の中身が古い・薄いなら書き直しの候補
2. **店を探す言葉（local）**: `sdb.py queries --days 28 --like 前橋`、`--like 群馬`、`--like ヘッドスパ`。
   「前橋 ヘッドスパ」の順位は毎月必ず書く（最優先の言葉）。どのページが出ているかは `sdb.py pages`
3. **題を直す候補**: 表示は多いのにクリックが少ない記事・言葉（`sdb.py pages --days 90`、`queries --days 90`）
4. **案内を直す候補**: 読まれているのにLINEへ進まない記事。`python scripts/site/analyze.py` のページ別を見る
5. **重なっている記事**: `sdb.py posts` で同じ疑問に答える記事が複数ないか。あれば「どれを残し、どれをまとめるか」を案にする
6. **検品**: 通過率と、よく出る指摘（context）。同じ指摘が続くなら手順書の直しどころを書く

数が少ないうちは、勝ち負けを言い切らない（表示が月10回未満の言葉は「まだ分からない」）。

## 2. 所見を書く（最大5件）
```
python scripts/hpb/db_put.py --finding --store umbrella-mens --channel seo --month <YYYY-MM> --agent search-analyst --category traffic|funnel|content|tracking --severity critical|warning|info|good --confidence high|medium|low --title "<結論を1文>" --detail "<根拠の数字と、次にすること>" --evidence '{"period":"...","...":0}'
```
`/admin/seo` の所見欄に出る。書き直しや題の変更は「案」として書く（例: 今の題 → 直した題。調べる言葉を入れる）。

## 3. 振り返りと報告
`run-reflection` の手順で `--channel seo --agent search-analyst --run-ref search:analysis:<YYYY-MM>`。
報告: 一番大事な1点、直す候補の一覧、「前橋 ヘッドスパ」の順位の推移。
