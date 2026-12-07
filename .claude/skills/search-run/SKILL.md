---
name: search-run
description: 検索集客（コラム）の流れを実行する。research（テーマ在庫の補充）／write（今週の記事を書いて検品し下書き保存）／analysis（月次分析）／local（店情報の点検）。省略時は research→write。
argument-hint: "[research|write|analysis|local]"
user-invocable: true
---

# 検索集客 実行

引数: `$ARGUMENTS`
- `research` = 柱ごとの在庫が3週分に足りなければ、調べる言葉つきのテーマを補充
- `write` = 編集長が今週のテーマを選ぶ → 執筆 → 検品 → 合格した原稿だけ下書き保存 → Discordで承認依頼
- `analysis` = 月次分析（題を直す記事・案内を直す記事・重なっている記事・「前橋 ヘッドスパ」の順位）
- `local` = 店情報の点検（表記のずれ・AIの答えの記録）
- 省略 = research → write

`search-orchestrator`（編集長）に委譲する。引数があればその工程だけを指示に含める。
**記事の公開はしない**（承認は井上さん）。定期実行はまだ登録していない（手動で `/search-run`）。
