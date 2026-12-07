# -*- coding: utf-8 -*-
"""井上さんのメモ（Discord「#今日の店」）1件を、GBP と Instagram の下書きに広げる。

    python scripts/threads/owner_share.py list
        まだ広げていないメモ（直近3日・owner_notes.shared_at が空）を表示する
    python scripts/threads/owner_share.py gbp --note-id 20 --text-file gbp.txt [--image-index 0] [--dry-run]
        GBP「最新情報」用の文面を、承認依頼として登録する（content_drafts channel_type='gbp'）。
        メモに写真があれば1枚添える。投稿は承認後に人が行う（自動投稿しない）
    python scripts/threads/owner_share.py instagram --note-id 20 --phrase "..." --caption-file cap.txt [--dry-run]
        scripts/instagram/make_post.py を呼ぶ（写真があれば写真カード、無ければ文字カード）
    python scripts/threads/owner_share.py done --note-id 20 --result "GBP・Instagram"
    python scripts/threads/owner_share.py skip --note-id 20 --reason "お客様が特定できる内容"
        メモを「広げ済み／見送り」にする（次回の list に出なくなる）

文面は check_article.py のチェックを通し、NG・要確認が1つでもあれば登録しない。
写真そのものを生成AIで作ることはしない。写真が無い日は GBP は文章だけ、Instagram は文字カードにする。
環境変数（.env.local）: DISCORD_BOT_TOKEN / DISCORD_CHANNEL_GBP（無ければ DISCORD_CHANNEL_NOTICE）。
DB: supabase/migrations/0045_owner_note_share.sql
"""
import argparse
import re
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parent / "hpb"))
import check_article  # noqa: E402
from hpb_db import connect, env  # noqa: E402
from owner_notes import _discord_post  # noqa: E402
from threads_notify import with_footer  # noqa: E402

WINDOW_DAYS = 3                 # これより古いメモは「今日の出来事」として出さない
GBP_MIN, GBP_MAX = 80, 400      # GBP「最新情報」は短いほうが読まれる（上限1,500字のうち冒頭しか表示されない）
# check_article.py に無い、ここで追加して止める語（Instagram と同じ考え方。scripts/instagram/make_post.py の EXTRA_BAN）
EXTRA_BAN = re.compile(r"限定|メンズエステ|高級|上質|特別|ご褒美|セール")
URL = re.compile(r"https?://|www\.|\.(com|jp|net)\b")


def get_note(con, note_id):
    row = con.execute("select id, raw_text, image_urls, posted_at, shared_at, share_result from owner_notes where id=%s",
                      (note_id,)).fetchone()
    if not row:
        sys.exit(f"owner_notes {note_id} が存在しません")
    return row


def validate_gbp(text):
    """問題の一覧を返す（空なら通過）。"""
    errs = []
    n = len(text)
    if not (GBP_MIN <= n <= GBP_MAX):
        errs.append(f"GBPの文面は{GBP_MIN}〜{GBP_MAX}字（今は{n}字）")
    if text.count("LINE") != 1:
        errs.append(f"LINEへの案内は文中に1回だけ（今は{text.count('LINE')}回）")
    if URL.search(text):
        errs.append("URLは書かない（リンクはGBPのボタンで付ける）")
    if "#" in text or "＃" in text:
        errs.append("ハッシュタグは付けない（GBPでは効かない）")
    bad, warn = check_article.check(text)
    errs += bad + warn                      # 確定外の価格・他店の話も止めて、人に確認する
    errs += [f"使わない語: 「{m.group(0)}」" for m in EXTRA_BAN.finditer(text)]
    return errs


def cmd_list(_):
    con = connect()
    rows = con.execute(
        "select id, raw_text, image_urls, posted_at at time zone 'Asia/Tokyo' as posted_jst from owner_notes "
        "where shared_at is null and posted_at >= now() - make_interval(days => %s) order by posted_at",
        (WINDOW_DAYS,)).fetchall()
    if not rows:
        print("広げるメモはありません（直近3日に新しいメモが無いか、すべて処理済み）")
        return
    for r in rows:
        urls = r["image_urls"] or []
        print(f"== note_id={r['id']}  {r['posted_jst']:%m/%d %H:%M}  写真{len(urls)}枚")
        print(r["raw_text"])
        for i, u in enumerate(urls):
            print(f"  [{i}] {u}")
        print()


def cmd_gbp(a):
    con = connect()
    note = get_note(con, a.note_id)
    text = Path(a.text_file).read_text(encoding="utf-8").strip()
    errs = validate_gbp(text)
    if errs:
        print("NG: 文面を直してください（登録していません）")
        for e in errs:
            print("  -", e)
        sys.exit(1)
    urls = note["image_urls"] or []
    image_url = urls[a.image_index] if urls and not a.no_image else None

    parts = ["📍 GBP「最新情報」の投稿案（井上さんのメモから）", "", text]
    if image_url:
        parts += ["", "⚠️ 写真に お客様が写っていないか確認 してください（自動では判定できません）。"]
    parts += ["", "承認後、Googleビジネスプロフィールの「最新情報を追加」に貼り付けて投稿してください"
              + ("（写真は長押しで保存）。" if image_url else "。")]
    summary = "\n".join(parts)

    if a.dry_run:
        print(f"dry-run（{len(text)}字・写真{'あり' if image_url else 'なし'}。登録・送信はしていません）\n{summary}")
        return
    if con.execute("select 1 from content_drafts where owner_note_id=%s and channel_type='gbp'", (note["id"],)).fetchone():
        sys.exit(f"このメモ（{note['id']}）のGBP下書きはすでにあります")
    draft = con.execute(
        "insert into content_drafts (channel_type, content_text, status, owner_note_id, image_url) "
        "values ('gbp', %s, 'pending', %s, %s) returning id", (summary, note["id"], image_url)).fetchone()
    con.commit()

    channel = env("DISCORD_CHANNEL_GBP") or env("DISCORD_CHANNEL_NOTICE")
    msg = None
    if channel and env("DISCORD_BOT_TOKEN"):
        body = {
            "content": with_footer(summary, "blog"),
            "allowed_mentions": {"parse": []},
            "components": [{"type": 1, "components": [
                {"type": 2, "style": 3, "label": "承認", "custom_id": f"approve:{draft['id']}"},
                {"type": 2, "style": 1, "label": "修正", "custom_id": f"edit:{draft['id']}"},
                {"type": 2, "style": 4, "label": "却下", "custom_id": f"reject:{draft['id']}"},
            ]}],
        }
        if image_url:
            body["embeds"] = [{"image": {"url": image_url}}]
        try:
            msg = _discord_post(f"/channels/{channel}/messages", body)
        except Exception as e:  # noqa: BLE001 - 通知失敗でも下書きは成立させる
            print(f"Discord送信に失敗: {e}")
    if msg:
        con.execute("update content_drafts set discord_channel_id=%s, discord_message_id=%s where id=%s",
                    (msg["channel_id"], msg["id"], draft["id"]))
        con.commit()
    print(f"登録しました: content_drafts={draft['id']} owner_note={note['id']} "
          f"discord={'送信済み' if msg else '未送信（/admin/approvals で承認）'}")


def cmd_instagram(a):
    con = connect()
    note = get_note(con, a.note_id)
    cmd = [sys.executable, str(HERE.parent / "instagram" / "make_post.py"),
           "--phrase", a.phrase, "--caption-file", a.caption_file,
           "--note", f"井上さんのメモ（owner_notes id={note['id']}）から"]
    if note["image_urls"] and not a.no_image:
        cmd += ["--owner-note", str(note["id"]), "--image-index", str(a.image_index)]
    else:
        cmd += ["--template", "text"]
    if a.dry_run:
        cmd.append("--dry-run")
    elif con.execute("select 1 from instagram_posts where owner_note_id=%s", (note["id"],)).fetchone():
        sys.exit(f"このメモ（{note['id']}）のInstagram投稿案はすでにあります")
    sys.exit(subprocess.run(cmd).returncode)


def _mark(note_id, result):
    con = connect()
    get_note(con, note_id)
    con.execute("update owner_notes set shared_at=now(), share_result=%s where id=%s", (result, note_id))
    con.commit()
    print(f"owner_notes {note_id}: {result}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("list").set_defaults(fn=cmd_list)

    p = sub.add_parser("gbp")
    p.add_argument("--note-id", type=int, required=True)
    p.add_argument("--text-file", required=True)
    p.add_argument("--image-index", type=int, default=0)
    p.add_argument("--no-image", action="store_true", help="写真があっても添えない（お客様が写っているときなど）")
    p.add_argument("--dry-run", action="store_true")
    p.set_defaults(fn=cmd_gbp)

    p = sub.add_parser("instagram")
    p.add_argument("--note-id", type=int, required=True)
    p.add_argument("--phrase", required=True)
    p.add_argument("--caption-file", required=True)
    p.add_argument("--image-index", type=int, default=0)
    p.add_argument("--no-image", action="store_true", help="写真があっても文字カードにする")
    p.add_argument("--dry-run", action="store_true")
    p.set_defaults(fn=cmd_instagram)

    p = sub.add_parser("done")
    p.add_argument("--note-id", type=int, required=True)
    p.add_argument("--result", required=True, help="どこに出したか（例: GBP・Instagram）")
    p.set_defaults(fn=lambda a: _mark(a.note_id, f"下書き作成: {a.result}"))

    p = sub.add_parser("skip")
    p.add_argument("--note-id", type=int, required=True)
    p.add_argument("--reason", required=True)
    p.set_defaults(fn=lambda a: _mark(a.note_id, f"見送り: {a.reason}"))

    a = ap.parse_args()
    a.fn(a)


if __name__ == "__main__":
    main()
