# MEN'S GROOMING SPA umbrella — サイト＋改善基盤

群馬県前橋市の男性専用サロンのWebサイト。ターゲットは35〜50代の「美容に詳しくない普通の男性」。ブランドメッセージは「月に一度、自分を整える。」

## 技術構成

- Next.js 16 (App Router, TypeScript, Turbopack) + Tailwind CSS v4（`app/globals.css` の `@theme` でトークン定義）
- Supabase: Postgres（CMSデータ）/ Auth（管理者1名）/ Storage（`site-images` バケット）
- ホスティング: Vercel。環境変数は `.env.local.example` 参照
- Supabase未設定でも `lib/fallback-data.ts` でサイトは動く（seed.sqlと内容を同期させること）

## アーキテクチャの要点

- 公開ページは**フル静的**。データ取得は必ず `lib/cms.ts`（`unstable_cache` + タグ）経由。公開側で `cookies()` や `lib/supabase/server.ts` を使わない（動的化してしまう）
- 管理画面 `/admin` は Server Actions（`app/admin/actions/`）で保存し `revalidateTag(tag, "max")` で即反映。Next 16 なので revalidateTag は第2引数必須
- `/admin` の認証は `proxy.ts`（旧middleware）→ `lib/supabase/middleware.ts`
- 全LINE CTAは `components/analytics/LineCtaLink.tsx` 経由（GA4 `line_click` イベント、最重要KPI）。素の `<a href={line_url}>` を作らない
- 画像はスロット式（`images` テーブル）。アップロードはクライアント→Storage直接、URL更新のみServer Action

## コンテンツ上の絶対ルール

- **未確定の価格をコードやseedに書かない**。`price_status: 'fixed'|'tbd'|'hidden'` で制御し、表示は `PriceLabel` に一元化。確定済みは 月9,900円/浄12,870円/育毛1回17,600円 と、ヘッドスパだけ 月7,700円（定価8,800円）・浄10,450円（定価11,550円）（2026-12-05 オーナー確認）のみ。
  期間限定キャンペーン（2026-09-01〜10-31・新規限定・男性限定）の「カット＋シェービング＋選べるフェイシャル 通常9,900円→8,800円（税込）」は
  2026-09-22 にオーナーが確定・実施を確認済み。表示は `lib/campaign.ts` だけを情報源にし、終了日時を過ぎると自動で消える
  はじめての方の「体験メニュー」（【初回】カット＋シェービング＋選べる体験 7,700円・約90分、2026-12〜2027-02のお試し）は
  2026-12-07 にオーナーが確定。表示は `lib/experience-menu.ts` だけを情報源にし、`/menu/cut` に出す。9,900円〜のコースとは別物と必ず書く
- **医療的断定表現の禁止**: 「治る」「改善する」「必ず」「若返る」など。育毛・ヘッドスパ・フェイシャル・インナービューティーすべてで
- **煽り禁止**: 「今だけ」「残り○名」等の偽の希少性、過度な値引き訴求、高級すぎる演出、「選ばれた男性だけ」的な表現
- 電話番号は非掲載（JSON-LDにも入れない）。CTAはLINEのみ。Hot Pepperは載せない
- **店舗の事実を捏造しない**。特に「個室」「完全個室」は誤り（個室はない）。正しくは「男性専用のスペース」「男性だけの空間」。設備・実績・受賞歴なども、確認できないものは書かない
- KIRASUI「全国1%」等の実績表現は根拠資料の確認前に使わない

## オーナー宛ての報告（Discord・ダッシュボード）

井上さん宛ての通知・報告は、AIやプログラムの用語を使わず、やさしい言葉で書く（2026-12-07 指示）。
英語の重要度（[warning]）・管理番号（#102）・種類名（no_draft_today）・ファイル名やコマンドは本文に出さない。
書き方と言い換え表は `.claude/skills/plain-report/SKILL.md`。`scripts/threads/threads_notify.py` の `plainify()` が最後の砦として一部を自動で直す。

## 検証

- `npx tsc --noEmit` → `npm run build`。ビルド出力で公開ページが全て `○ (Static)` であることを確認
- 開発サーバーは `.claude/launch.json` の `dev`（port 3000）

## 集客KPI基盤（HPB / GBP / SEO / GA4 を横断する改善サイクル）

サロン集客を「様々な切り口で増やす」ための分析基盤。最初のチャネルはホットペッパービューティー（HPB）。
運用ルール・分析原則は [scripts/hpb/GUIDE.md](scripts/hpb/GUIDE.md) を参照（HPB関連のエージェントは必ず読む）。

- **データ**: Supabase Postgres（`supabase/migrations/0027_kpi_analysis.sql`）。HPB固有の実績は `hpb_*`、
  所見・戦略・戦略案・実ページ観察・分析手法・実行記録・レポートは `channel` 列付きの共通テーブル
  （`findings` / `strategies` / `strategy_options` / `page_observations` / `analysis_methods` / `analysis_runs` /
  `agent_tasks` / `analysis_reports` / `notifications`）。GBP/SEO/GA4 の月次指標は `channel_metrics`
- **取り込み・書き込み**: `scripts/hpb/*.py`（Python 3 + pdfplumber + psycopg）。`.env.local` の
  `HPB_DATABASE_URL`（Session pooler URI）で直接接続する。PDF解析が必要なので**ローカルPCで実行**する
- **エージェント**: `.claude/agents/hpb-*.md`（13体）と `.claude/skills/hpb-*`（`/hpb-run` 等）。
  全員が `python scripts/hpb/context.py` で読み、`db_put.py` / `query.py --write` で書く。
  `query.py` の更新系はKPI基盤のテーブルにしか効かない（CMSテーブルは書き換えられない）
- **画面**: `/admin/kpi`（集客KPIハブ）と `/admin/hpb`（HPB：サロンレポート／リボンのタブ・月次レポート）が描画する。
  レポートはHTMLファイルではなく `analysis_reports`（Markdown＋JSON）として保存する
- **通知**: `scripts/hpb/notify.py` がサイトと同じ Discord Bot で要約＋レポートURLを送る（`DISCORD_CHANNEL_KPI`）
- **秘密情報**: `scripts/hpb/config.json`（店舗コード・掲載プラン月額。テンプレートは `config.example.json`）と
  `data/`（Salon Report PDF・history.json）は untracked
- ここで扱う実売上・掲載料などの数値は **公開サイト側のコード・seed・文言に絶対に転記しない**
  （サイトの未確定価格ルールとは別管理）

## 振り返り（4層）— 全エージェント共通

担当は作業の最後、完了報告の直前に1回 `scripts/reflect/reflect.py add` で振り返りを書く（手順: `.claude/skills/run-reflection/SKILL.md`）。
①成果 ②やったこと＋自己診断 は `run_reflections`、③仕組みの改善案（kind=system）と ④事業の改善案（kind=business）は
`improvement_proposals` に分けて入る（`0032_run_reflections.sql`）。③は点検担当（threads-caretaker）が毎朝、
④は知識整理（threads-librarian・週1）と戦略担当（hpb-strategist・月1）が読んで仕分ける。管理画面は `/admin/kpi/threads`・`/admin/hpb`。

## 自律改善（仕組みが自分を直す。でも安全に）

毎朝5:00（`mensumbrella-threads-improve`）に修繕担当（`.claude/agents/auto-improver.md`、手順 `.claude/skills/self-improve/SKILL.md`）が
「仕組みの改善案」から直したいファイルの新しい中身を `scripts/improve/_work/` に書き、`scripts/improve/improve.py draft` に渡す。
`scripts/improve/gate.py` が auto（Threads手順書の小さな文言・judge.py のしきい値）/ approval / forbidden（公開サイト・DB・絶対ルール・権限・この仕組み自身）に仕分け、
`auto-improve/<id>` ブランチにコミットする（作業フォルダは切り替えない）。**今は全件オーナーの承認制**（`improve.py` の `AUTO_APPLY=False`。
全自動への切り替えはオーナーの判断でのみ行う）。承認は `/admin/activity` の「仕組みの修正」。反映は `improve.py tick`（5:00と見張りのあと）が
`git merge --ff-only` で行い、7日後に効果（失敗率・異常件数・ルール要確認率）を前後比較して、良くなっていなければ自動で元に戻す（`0036_auto_improve.sql`）。

## 稼働タイムライン

`/admin/activity`（管理画面タブ「稼働状況」）が、いま動いている担当・今日の時間割（予定と実際の実行の突き合わせ）・
実行ツリー（工程→振り返り、HPB統括→担当）・直近48時間の出来事を60秒ごとに更新して出す。
時間割の定義は `lib/admin/activity-build.ts` の `SCHEDULE`（定期実行の時刻を変えたらここも直す）。
定期実行は開始時に `run_log.py --start` で `agent_runs` に status=running を書き、終了時に同じ行を更新する（`0035_activity_timeline.sql`）。

## サイト改善ループ（公開サイト自体を良くする）

サイトの変更を「実験」として登録し、変更前後の同じ日数を比べて判定する。最重要KPIは line_click（訪問あたりの率で比較）。

- **毎日 04:30**: `scripts/site/run-daily.ps1` → `scripts/site/daily.py`（Windowsタスク `mensumbrella-site-daily`、登録は `scripts/site/register-task.ps1`）。
  GA4（`scripts/site/ga4-daily.mjs`）→ `site_metrics_daily`（日×ページ）と `channel_metrics`(ga4, 月合計) に保存し、期間の終わった実験を判定してDiscordへ通知
- **登録**: `/admin/ga4` の「サイト改善の実験」フォーム（`experiments` テーブル、`0031_site_experiments.sql`）。何を変えた・なぜ・どうなるはず・ページ・指標がないとDBが拒否する
- 数が少ない（LINEクリック前後合計10件未満など）ときは勝ち負けを付けず期間を延長（最長28日）。採用／元に戻すの判断と作業は人が行う（自動で戻さない）

## Threads検証 → 公式ブログ化パイプライン

**【2026-11-20〜 自動投稿は停止中】** 毎日3本の自動投稿（post1〜3）と毎朝の3本づくり（validate）は、オーナーが効果が見合わないと判断して止めた。
タスクは無効のまま、監視も対象外。**エージェントは勝手に再開・有効化しない**（再開はオーナーの明示の指示のみ）。投稿は `/threads-batch`（人が決めて井上さんの合図で出す）だけ。

30〜50代男性の悩みをリサーチし、Threadsに1日3投稿 → 最も反応が良かった1本のテーマだけを翌日ブログ記事にする。
記事は `posts`（draft, source=ai）に入り、Discord承認（`content_drafts`）で公開する。**自動公開はしない**。
運用・接続手順は [scripts/threads/GUIDE.md](scripts/threads/GUIDE.md)、エージェントは `.claude/agents/threads-*.md`、
実行は `/threads-run`。書く前に必ず `.claude/skills/threads-blog-rules/SKILL.md` を読む。
DBは `0029_threads_pipeline.sql`（`threads_topics` / `threads_trials`）と `0030_threads_ops.sql`（`pipeline_issues` ほか）。書き込みは `scripts/threads/tdb.py` 経由のみ。
担当は6名（統括・リサーチ・検証・執筆・点検・知識整理）。人格は `.claude/agents/`、手順は `.claude/skills/threads-*`、名簿は `agent_roster`。
答え合わせは T+1（翌朝）と T+7（1週間後）の2点で、`threads_trial_snapshots` に残し、前の7日間の平均と比べて判定する
（`scripts/threads/judge.py`、`0033_threads_t7.sql`）。下書きは `predicted_metric`・`predicted_vs_baseline`・`topic_tag`（トピックタグ1つ。候補と禁止は `scripts/threads/tags.md`、`0037_threads_topic_tag.sql`）が無いとDBが拒否する。
知識（`knowledge` source=threads）は3つのルールで運用する（`0034_knowledge_rules.sql`）: 型は保留で始まり、根拠（`knowledge_evidence`）の支持が3件以上かつ反証より多いときだけ採用できる／自動で書いた知識は削除できず、退役させて理由を残す／全担当が最初に `tdb.py --knowledge` を読む。
アカウント全体の数字（日別の表示・反応・投稿数、URL別リンククリック、フォロワー数）は毎朝5:50に `threads_api.py account-daily` が
`threads_account_daily` / `threads_link_clicks_daily`（`0040_threads_account.sql`）と `channel_metrics`(threads, 月合計) に保存し、
`/admin/kpi/threads` の「アカウント全体」カードが推移と気づき（`lib/admin/threads-account.ts` の決まったルール）を出す。1日は日本時間の前日16時〜当日16時。
管理画面は `/admin/kpi/threads`。点検（自分自身を直すループ）は `scripts/threads/health.py` → `pipeline_issues`、学びは `knowledge`（source=threads）。

## 検索集客（SEO・MEO・LLMO）— 店名を知らない人に検索で見つけてもらう

2026-12-04 に井上さんと決めた作り直し。戦略の図解は `docs/search-strategy.html`、運用は [scripts/search/GUIDE.md](scripts/search/GUIDE.md)。
コラムのネタ元を「Threadsで反応が良かった話」から「実際に検索されている言葉」に切り替える。週4本（頭皮とヘッドスパ2・ヒゲ剃りと肌1・40代からの髪の変化1）。
最優先の言葉は「前橋 ヘッドスパ」（井上さんの一番の得意分野）。地域は前橋を基本に、群馬全体と仕事で前橋に来る人まで広く取る。
- **記事の型（必ず守る）**: 題に調べる言葉をそのまま入れる／本文は最初に答えを書く／読んだ後の行き先を書く前に決める。共通ルールは `.claude/skills/search-rules/SKILL.md`
- **データ**: `0046_search_pipeline.sql`。Search Console の日次（`search_queries_daily` / `search_pages_daily`）は毎朝 `scripts/search/collect.py`
  （`site:daily` の中で実行）が貯める。テーマ在庫は `search_topics`、検品の結果は `search_reviews`
- **担当6名**（`.claude/agents/`）: 編集長 `search-orchestrator`／需要調査 `search-researcher`／執筆 `search-writer`／検品 `search-checker`／
  分析 `search-analyst`／店情報の番人 `local-keeper`。実行は `/search-run`（定期実行は未登録）。書き込みは `scripts/search/sdb.py` 経由のみ
- **書く人と確かめる人を分ける**: `sdb.py save` は「検品担当が合格にした原稿と同じもの」しか保存できない。不合格は「どの文が・なぜだめか」を必ず残す
  （井上さんが読む）。保存は下書きとDiscord承認依頼まで。**自動公開はしない**

## エラー監視・自動修復（仕組みの外側から見張る）

定期実行の仕組み自体が壊れると、その上で動く点検も一緒に止まる（2026-10-22〜11-09は全タスクの起動方式が壊れて18日間気づけなかった）。
そのため監視は仕組みの外側に置く。
- **監視担当** `scripts/monitor/watchdog.py`（Claude不要・2時間おき＋ログオン時）: Windowsタスクの失敗／routineの途絶／データの鮮度（GA4・Threadsアカウント）を点検し、
  `pipeline_issues`（channel='system'）に記録、1回1通にまとめてDiscord（点検用チャンネル）へ。自動修復は RUNBOOK の範囲だけ
  （起動方式を wscript経由→pwsh直接に戻す／`SAFE_RERUN` の再実行・取り込み直し）。
- **修復担当** `.claude/agents/error-fixer.md`（手順 `.claude/skills/error-fix/SKILL.md`、毎日07:45・対象があるときだけ）: 自動で直せなかった件を調べる。
  コードの変更は `improve.py draft`（承認制）、環境・秘密情報は人へ（`scripts/monitor/issues.py escalate`）。承認制は外さない。
- **クラウドの見張り** `app/api/cron/watchdog/route.ts`（Vercel Cron・毎日）: PCが止まって記録が途絶えたことを検知。`CRON_SECRET` が必要。
- 画面は `/admin/errors`。登録は `pwsh -File scripts/monitor/register-tasks.ps1`。タスクは pwsh を直接起動する（wscript経由は使わない）。
