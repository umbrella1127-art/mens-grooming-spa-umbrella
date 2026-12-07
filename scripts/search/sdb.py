# -*- coding: utf-8 -*-
"""検索集客（コラム）のDB窓口。search-* の担当はこれ経由でしか書かない。

    python scripts/search/sdb.py context                         # 今の状態（データの新しさ・在庫・検品・最近の記事）
    python scripts/search/sdb.py queries [--days 28] [--like 頭皮] [--min-impressions 2]
    python scripts/search/sdb.py pages [--days 28]
    python scripts/search/sdb.py posts                           # 公開済み・下書きの題名（重複の確認用）
    python scripts/search/sdb.py topic --id 3                    # テーマ1件の全文（答え・根拠）と検品の記録の全文
    python scripts/search/sdb.py add-topic --pillar headspa --query "ヘッドスパ 頻度" \
        --answer "最初に書く答え（1〜2文）" --destination menu/head-spa --source search_console \
        [--title "題の案"] [--evidence '{"impressions":5,"position":61}']
    python scripts/search/sdb.py pick --id 3                     # 編集長：今週書くテーマに決める
    python scripts/search/sdb.py drop --id 3 --reason "..."      # 書かないと決めた理由を残す
    python scripts/search/sdb.py review --topic-id 3 --file scripts/search/_work/article-3.md \
        --title "題" --excerpt "…" --meta-description "…" --verdict fail --summary "..." --issues '[{"quote":"…","rule":"…","reason":"…"}]'
    python scripts/search/sdb.py save --topic-id 3 --title "題" --excerpt "…" --meta-description "…" \
        --body-file scripts/search/_work/article-3.md

決まり（DBとこのスクリプトが強制する）
  - テーマは「調べる言葉」「最初に書く答え」「読んだ後の行き先」が無いと登録できない
  - 題には「調べる言葉」の語がすべて入っていないと検品も保存もできない
  - 検品（review）は原稿の指紋を残す。save は「同じ原稿が合格している」ときだけ通る
    ＝ 書いた担当が自分で合格にしても、原稿を1文字でも変えたら保存できない
  - save は posts に下書き（draft）で入れて Discord に承認依頼を送るだけ。公開は絶対にしない
"""
import argparse
import hashlib
import json
import re
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "hpb"))
sys.path.insert(0, str(ROOT / "threads"))
from hpb_db import JST, connect, env  # noqa: E402

PILLARS = {
    "headspa": "頭皮とヘッドスパ",
    "shaving": "ヒゲ剃りと肌",
    "hair": "40代からの髪の変化",
    "local": "前橋・群馬で店を探す人",
}
WEEKLY_PLAN = {"headspa": 2, "shaving": 1, "hair": 1}   # 週4本（2026-12-04 決定）。local はコラムではなくページの強化


def show(rows):
    if not rows:
        print("(0件)")
        return
    for r in rows:
        print(" | ".join(f"{k}={'' if v is None else str(v)[:110]}" for k, v in r.items()))
    print(f"({len(rows)}件)")


def sha(title, excerpt, meta, body):
    """検品した原稿の指紋。題・抜粋・説明文・本文のどれか1文字でも変わると別物になる。"""
    parts = [x.replace("\r\n", "\n").strip() for x in (title, excerpt, meta, body)]
    return hashlib.sha256(json.dumps(parts, ensure_ascii=False).encode("utf-8")).hexdigest()


def missing_words(title, query):
    """題に入っていない「調べる言葉」の語を返す（空なら合格）。"""
    return [w for w in query.replace("　", " ").split() if w not in title]


def norm_destination(d):
    """行き先を '/menu/head-spa' の形にそろえる。
    Git Bash は '/menu/…' という引数を 'C:/Program Files/Git/menu/…' に書き換えてしまうので、それを元に戻す。
    先頭の '/' を省いた 'menu/head-spa' も受け付ける（Git Bash から打つときはこの形が安全）。"""
    d = d.replace("\\", "/")
    m = re.match(r"^[A-Za-z]:/.*?/Git(/.*)$", d)
    if m:
        d = m.group(1)
    return d if d.startswith("/") else "/" + d


def get_topic(con, topic_id):
    t = con.execute("select * from search_topics where id=%s", (topic_id,)).fetchone()
    if not t:
        sys.exit(f"テーマ {topic_id} が存在しません")
    return t


# ---------- 読む ----------

def sync_published(con):
    """承認で公開された記事を、テーマ在庫の状態に反映する（公開は管理画面/Discord側で起きるので、ここで追いかける）。"""
    con.execute("update search_topics t set status='published', updated_at=now() from posts p "
                "where p.id=t.post_id and p.status='published' and t.status='drafted'")
    con.execute("update search_topics t set status='drafted', updated_at=now() from posts p "
                "where p.id=t.post_id and p.status='draft' and t.status='published'")
    con.commit()


def cmd_context(con, a):
    sync_published(con)
    last = con.execute("select max(day) d from search_queries_daily where query='(all)'").fetchone()["d"]
    today = datetime.now(JST).date()
    stale = last is None or (today - last).days > 5
    print(f"== 検索データ: {last or 'なし'} まで" + ("  ⚠ 古い。取り込みが止まっている（/admin/errors）" if stale else ""))
    print("== 直近28日と、その前の28日（サイト全体）")
    show(con.execute(
        "select case when day > (select max(day) from search_queries_daily) - 28 then '直近28日' else '前の28日' end period, "
        "sum(clicks) clicks, sum(impressions) impressions, "
        "round((sum(position*impressions)/nullif(sum(impressions),0))::numeric,1) position "
        "from search_queries_daily where query='(all)' and day > (select max(day) from search_queries_daily) - 56 "
        "group by 1 order by 1 desc").fetchall())
    print("== テーマ在庫（柱 × 状態）  週の配分: " + " / ".join(f"{PILLARS[k]} {n}本" for k, n in WEEKLY_PLAN.items()))
    show(con.execute("select pillar, status, count(*) n from search_topics group by 1,2 order by 1,2").fetchall())
    print("== 今週書くと決まったテーマ（picked）")
    show(con.execute("select id, pillar, target_query, title_draft, destination from search_topics "
                     "where status='picked' order by id").fetchall())
    print("== 在庫（stock。古い順）")
    show(con.execute("select id, pillar, target_query, source, evidence from search_topics "
                     "where status='stock' order by pillar, id").fetchall())
    print("== 直近の検品（不合格の理由は issues）")
    show(con.execute("select r.created_at::date d, r.topic_id, t.target_query, r.verdict, r.summary, r.issues "
                     "from search_reviews r join search_topics t on t.id=r.topic_id "
                     "order by r.created_at desc limit 8").fetchall())
    print("== 検品の通過率（直近28日・原稿ごとの最初の検品）")
    show(con.execute(
        "select count(*) n, count(*) filter (where verdict='pass') passed from ("
        "select distinct on (topic_id) topic_id, verdict from search_reviews "
        "where created_at > now() - interval '28 days' order by topic_id, created_at) x").fetchall())


def cmd_queries(con, a):
    sql = ("select query, sum(clicks) clicks, sum(impressions) impressions, "
           "round((sum(position*impressions)/nullif(sum(impressions),0))::numeric,1) position, "
           "count(distinct day) days from search_queries_daily "
           "where query<>'(all)' and day > (select max(day) from search_queries_daily) - %s")
    args = [a.days]
    if a.like:
        sql += " and query like %s"
        args.append(f"%{a.like}%")
    sql += " group by 1 having sum(impressions) >= %s order by impressions desc, query limit %s"
    args += [a.min_impressions, a.limit]
    show(con.execute(sql, args).fetchall())


def cmd_pages(con, a):
    show(con.execute(
        "select page, sum(clicks) clicks, sum(impressions) impressions, "
        "round((sum(position*impressions)/nullif(sum(impressions),0))::numeric,1) position "
        "from search_pages_daily where day > (select max(day) from search_pages_daily) - %s "
        "group by 1 order by impressions desc limit %s", (a.days, a.limit)).fetchall())


def cmd_posts(con, a):
    show(con.execute("select status, slug, title, coalesce(published_at, created_at)::date d from posts "
                     "order by coalesce(published_at, created_at) desc limit 200").fetchall())


def cmd_topic(con, a):
    t = get_topic(con, a.id)
    print(json.dumps(t, ensure_ascii=False, default=str, indent=1))
    revs = con.execute("select id, created_at, verdict, summary, issues, checker from search_reviews "
                       "where topic_id=%s order by created_at", (a.id,)).fetchall()
    print(f"== 検品の記録（{len(revs)}回）")
    print(json.dumps(revs, ensure_ascii=False, default=str, indent=1))


# ---------- 書く ----------

def cmd_add_topic(con, a):
    evidence = json.loads(a.evidence) if a.evidence else {}
    row = con.execute(
        "insert into search_topics (pillar, target_query, title_draft, answer, destination, source, evidence) "
        "values (%s,%s,%s,%s,%s,%s,%s) on conflict (target_query) do nothing returning id",
        (a.pillar, " ".join(a.query.split()), a.title, a.answer, norm_destination(a.destination), a.source,
         json.dumps(evidence, ensure_ascii=False))).fetchone()
    con.commit()
    print(f"テーマ {row['id']} を在庫に入れました" if row else "同じ「調べる言葉」のテーマがすでにあります（追加しません）")


def cmd_pick(con, a):
    t = get_topic(con, a.id)
    if t["status"] != "stock":
        sys.exit(f"在庫（stock）のテーマだけ選べます（今は {t['status']}）")
    con.execute("update search_topics set status='picked', updated_at=now() where id=%s", (a.id,))
    con.commit()
    print(f"テーマ {a.id}「{t['target_query']}」を今週書くテーマにしました")


def cmd_drop(con, a):
    get_topic(con, a.id)
    con.execute("update search_topics set status='dropped', drop_reason=%s, updated_at=now() where id=%s",
                (a.reason, a.id))
    con.commit()
    print(f"テーマ {a.id} を取り下げました（理由を記録）")


def cmd_review(con, a):
    t = get_topic(con, a.topic_id)
    body = Path(a.file).read_text(encoding="utf-8")
    issues = json.loads(a.issues) if a.issues else []
    for it in issues:
        if not all(str(it.get(k, "")).strip() for k in ("quote", "rule", "reason")):
            sys.exit("issues は [{\"quote\":\"問題の文\",\"rule\":\"どの決まりか\",\"reason\":\"なぜだめか\"}] の形で書いてください")
    if a.verdict == "fail" and not issues:
        sys.exit("不合格には理由が必要です。--issues に「どの文が・どの決まりに・なぜだめか」を1件以上書いてください")
    miss = missing_words(a.title, t["target_query"])
    if a.verdict == "pass" and miss:
        sys.exit(f"題に「調べる言葉」の {miss} が入っていません。合格にできません（不合格として理由を記録してください）")
    if a.verdict == "pass" and issues:
        sys.exit("指摘（issues）が残っている原稿は合格にできません。直してから検品し直してください")
    con.execute(
        "insert into search_reviews (topic_id, verdict, summary, issues, body_sha, checker) values (%s,%s,%s,%s,%s,%s)",
        (a.topic_id, a.verdict, a.summary, json.dumps(issues, ensure_ascii=False), sha(a.title, a.excerpt, a.meta_description, body), a.checker))
    con.commit()
    # 不合格は「前回の合格のあと」から数える（合格して保存したあとの書き直しは、新しい原稿として数え直す）
    n = con.execute(
        "select count(*) n, count(*) filter (where verdict='fail' and created_at > coalesce("
        "(select max(created_at) from search_reviews where topic_id=%s and verdict='pass'), '-infinity')) f "
        "from search_reviews where topic_id=%s", (a.topic_id, a.topic_id)).fetchone()
    print(f"検品を記録しました: テーマ {a.topic_id} = {'合格' if a.verdict == 'pass' else '不合格'}"
          f"（指摘 {len(issues)}件）／これで {n['n']}回目の検品、不合格は {n['f']}回")
    if a.verdict == "fail" and n["f"] >= 3:
        print("⚠ 不合格が3回になりました。これ以上は回さず、編集長に「このテーマは書けない可能性がある」と報告してください")


def cmd_save(con, a):
    from check_article import check  # noqa: E402  機械チェック（禁止表現）は Threads 側と同じものを使う
    from save_blog import discord_send  # noqa: E402

    t = get_topic(con, a.topic_id)
    old = None
    if t["post_id"]:
        # 承認前の下書きだけ、同じ関所（題・禁止表現・検品の合格）を通したうえで差し替えられる
        old = con.execute("select id, slug, status from posts where id=%s", (t["post_id"],)).fetchone()
        if not a.revise:
            sys.exit("このテーマはすでに記事になっています（承認前の下書きを直すときは --revise \"直した理由\"）")
        if not old:
            sys.exit("ひもづく記事が見つかりません")
        if old["status"] != "draft" and not a.replace_published:
            sys.exit("この記事は公開済みです。公開中の記事の書き直しは、井上さんが差し替えを了承したときだけ "
                     "--replace-published を付けて実行します（いったん下書きに戻し、承認でもう一度公開される）")
    elif a.revise:
        sys.exit("--revise は、すでに下書きがあるテーマにだけ使えます")
    elif t["status"] != "picked":
        sys.exit(f"編集長が選んだテーマ（picked）だけ保存できます（今は {t['status']}）")
    body = Path(a.body_file).read_text(encoding="utf-8")
    miss = missing_words(a.title, t["target_query"])
    if miss:
        sys.exit(f"題に「調べる言葉」の {miss} が入っていません（型: 題に調べる言葉をそのまま入れる）")
    # 「美容室」を使えるのは、調べる言葉そのものに入っている比べる記事だけ
    compare = any(w in t["target_query"] for w in ("美容室", "美容院"))
    bad, warn = check("\n".join([a.title, a.excerpt, a.meta_description, body]), compare_biyou=compare)
    for w in warn:
        print(w)
    if bad:
        print("\n".join(bad))
        sys.exit("禁止表現が見つかったため保存しません。記事を直して、検品からやり直してください。")
    last = con.execute("select verdict, body_sha, summary from search_reviews where topic_id=%s "
                       "order by created_at desc limit 1", (a.topic_id,)).fetchone()
    if not last or last["verdict"] != "pass":
        sys.exit("検品に合格していません。検品担当（search-checker）の合格が必要です。")
    if last["body_sha"] != sha(a.title, a.excerpt, a.meta_description, body):
        sys.exit("合格した原稿と中身が違います（題・抜粋・説明文・本文のどれかが変わっています）。直したあとは、もう一度検品を受けてください。")

    fails = con.execute("select issues from search_reviews where topic_id=%s and verdict='fail' order by created_at",
                        (a.topic_id,)).fetchall()
    fixed = [it for f in fails for it in f["issues"]]
    if old:
        slug = old["slug"]
        post = con.execute(
            # 公開中だった記事も下書きに戻す。サイトに出るのは、承認でもう一度公開されたとき（公開は承認だけ、を崩さない）
            "update posts set title=%s, excerpt=%s, body_markdown=%s, meta_title=%s, meta_description=%s, "
            "status='draft', updated_at=now() where id=%s returning id",
            (a.title, a.excerpt, body, a.title, a.meta_description, old["id"])).fetchone()
        if not post:
            sys.exit("下書きの差し替えに失敗しました（記事が消されています）")
    else:
        slug = f"column-{datetime.now(JST):%Y%m%d}-{a.topic_id}"
        post = con.execute(
            "insert into posts (slug, title, excerpt, body_markdown, meta_title, meta_description, status, source) "
            "values (%s,%s,%s,%s,%s,%s,'draft','ai') returning id",
            (slug, a.title, a.excerpt, body, a.title, a.meta_description)).fetchone()
    was_published = bool(old and old["status"] == "published")
    lines = ([f"✏️ {'公開中のコラムの書き直しです' if was_published else 'コラムの下書きを書き直しました'}（{PILLARS[t['pillar']]}）",
              f"直した理由：{a.revise}"]
             + (["承認すると、書き直した内容でもう一度公開されます。"] if was_published else []) if old else
             [f"📝 コラムの下書き（{PILLARS[t['pillar']]}）"])
    lines += [
             f"タイトル：{a.title}",
             f"調べる言葉：{t['target_query']}",
             f"最初に書いた答え：{t['answer']}",
             f"読んだ後の行き先：{t['destination']}",
             "", a.excerpt, "",
             f"検品：合格（{last['summary']}）"]
    if fixed and not old:
        lines.append(f"検品で一度だめになり、直した点（{len(fixed)}件）")
        lines += [f"・「{it['quote'][:60]}」→ {it['reason'][:80]}" for it in fixed[:5]]
    lines += ["", "全文は管理画面 /admin/approvals か /admin/posts で確認できます。承認すると公開されます。"]
    summary = "\n".join(lines)
    draft = None
    if old:
        draft = con.execute("update content_drafts set content_text=%s where post_id=%s and status='pending' returning id",
                            (summary, post["id"])).fetchone()
    if not draft:
        draft = con.execute(
            "insert into content_drafts (channel_type, content_text, status, post_id) "
            "values ('blog', %s, 'pending', %s) returning id", (summary, post["id"])).fetchone()
    con.execute("update search_topics set status='drafted', post_id=%s, title_draft=%s, updated_at=now() where id=%s",
                (post["id"], a.title, a.topic_id))
    con.commit()

    try:
        msg = discord_send(env("DISCORD_CHANNEL_BLOG"), summary, draft["id"])
    except Exception as e:  # noqa: BLE001 - 通知に失敗しても下書き保存は成立させる
        msg = None
        print(f"Discord送信に失敗: {e}")
    if msg:
        con.execute("update content_drafts set discord_channel_id=%s, discord_message_id=%s where id=%s",
                    (msg["channel_id"], msg["id"], draft["id"]))
        con.commit()
    print(f"保存しました: post={post['id']} slug={slug} draft={draft['id']} "
          f"discord={'送信済み' if msg else '未送信（/admin/approvals で承認）'}")


def main():
    ap = argparse.ArgumentParser(description="検索集客（コラム）のDB窓口")
    sub = ap.add_subparsers(dest="command", required=True)
    sub.add_parser("context")
    p = sub.add_parser("queries")
    p.add_argument("--days", type=int, default=28)
    p.add_argument("--like")
    p.add_argument("--min-impressions", type=int, default=1)
    p.add_argument("--limit", type=int, default=150)
    p = sub.add_parser("pages")
    p.add_argument("--days", type=int, default=28)
    p.add_argument("--limit", type=int, default=60)
    sub.add_parser("posts")
    p = sub.add_parser("topic")
    p.add_argument("--id", type=int, required=True)
    p = sub.add_parser("add-topic")
    p.add_argument("--pillar", required=True, choices=list(PILLARS))
    p.add_argument("--query", required=True)
    p.add_argument("--answer", required=True)
    p.add_argument("--destination", required=True)
    p.add_argument("--source", required=True, choices=["search_console", "suggest", "owner", "shop"])
    p.add_argument("--title")
    p.add_argument("--evidence")
    p = sub.add_parser("pick")
    p.add_argument("--id", type=int, required=True)
    p = sub.add_parser("drop")
    p.add_argument("--id", type=int, required=True)
    p.add_argument("--reason", required=True)
    p = sub.add_parser("review")
    p.add_argument("--topic-id", type=int, required=True)
    p.add_argument("--file", required=True)
    p.add_argument("--title", required=True)
    p.add_argument("--excerpt", required=True)
    p.add_argument("--meta-description", required=True)
    p.add_argument("--verdict", required=True, choices=["pass", "fail"])
    p.add_argument("--summary", required=True)
    p.add_argument("--issues")
    p.add_argument("--checker", default="search-checker")
    p = sub.add_parser("save")
    p.add_argument("--topic-id", type=int, required=True)
    p.add_argument("--title", required=True)
    p.add_argument("--excerpt", required=True)
    p.add_argument("--meta-description", required=True)
    p.add_argument("--body-file", required=True)
    p.add_argument("--revise", help="承認前の下書きを差し替えるとき、直した理由を書く")
    p.add_argument("--replace-published", action="store_true",
                   help="公開中の記事を書き直す（井上さんが差し替えを了承したときだけ。--revise と一緒に使う）")
    a = ap.parse_args()

    con = connect()
    {"context": cmd_context, "queries": cmd_queries, "pages": cmd_pages, "posts": cmd_posts, "topic": cmd_topic,
     "add-topic": cmd_add_topic, "pick": cmd_pick, "drop": cmd_drop, "review": cmd_review,
     "save": cmd_save}[a.command](con, a)


if __name__ == "__main__":
    main()
