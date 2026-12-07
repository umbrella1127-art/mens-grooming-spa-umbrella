# -*- coding: utf-8 -*-
"""未投稿の見張り（Claudeを呼ばない軽いジョブ）。投稿時刻の後に run-job.ps1 watch から呼ばれる。

    python scripts/threads/watch.py            # 検知したら pipeline_issues に記録して Discord に知らせる
    python scripts/threads/watch.py --dry-run  # 記録も通知もせず表示だけ

朝の care（07:00）では当日の未投稿を検知できないため、その穴を埋める。見るのは2つ（どちらも health.py の判定を使う）:
  1. not_posted … 投稿時刻+1時間を過ぎても draft のまま。同じ投稿（trial_id）でも日付を付け替えて再利用された
     行は別の件として扱う（以前の検知より後に期限が来たものだけ新規。そうしないと過去に1度検知された
     trial_id は二度と拾えなくなる）
  2. run_missing … 今日の朝の定期実行（improve〜care）が agent_runs に無い。PCにログオンしていない・止まっていた
     日に、全タスクが一斉に走らないことを当日中に知らせる。記録は1日1件
再投稿（--live）はしない。最後の行に RESULT を出す（run_log.py が読む）。
注意: PC自体が止まっている間はこのジョブも走れない。気づけるのは、PCが戻って最初の watch（09:30/14:00/20:30）から。
"""
import argparse
import json
import sys
from datetime import datetime
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "hpb"))
from health import run_checks  # noqa: E402
from hpb_db import connect  # noqa: E402
from threads_notify import send as notify  # noqa: E402


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--dry-run", action="store_true")
    a = ap.parse_args()

    con = connect()
    findings = run_checks(con)["findings"]

    found_np = [f for f in findings if f["kind"] == "not_posted"]
    new_np = []
    for f in found_np:
        # 検知より前に出した記録は、同じ trial_id でも別の件（日付を付け替えて再利用された行）
        due = datetime.fromisoformat(f["evidence"]["due"])
        dup = con.execute("select 1 from pipeline_issues where kind='not_posted' "
                          "and evidence->>'trial_id' = %s and detected_at > %s",
                          (str(f["evidence"]["trial_id"]), due)).fetchone()
        if not dup:
            new_np.append(f)

    found_rm = [f for f in findings if f["kind"] == "run_missing"]
    new_rm = []
    for f in found_rm:
        dup = con.execute("select 1 from pipeline_issues where kind='run_missing' "
                          "and evidence->>'date' = %s", (f["evidence"]["date"],)).fetchone()
        if not dup:
            new_rm.append(f)

    if not new_np and not new_rm:
        print(f"新規検知なし（未投稿 既知{len(found_np)}件・定期実行の欠け 既知{len(found_rm)}件）")
        print("RESULT: ok")
        return
    for f in new_np + new_rm:
        print(f"[検知] {f['title']}")
    if a.dry_run:
        print("（dry-run: 記録・通知はしていません）")
        return

    for f in new_np:
        con.execute(
            "insert into pipeline_issues (kind, severity, title, detail, evidence, action_taken) "
            "values ('not_posted', 'critical', %s, %s, %s, %s)",
            (f["title"], "watch.py が投稿時刻+1時間の時点で draft のままの投稿を検知。"
             "PCのスリープ・停止、トークン切れ、post-due の異常などが考えられる。",
             json.dumps({**f["evidence"], "trial_id": str(f["evidence"]["trial_id"])}, default=str),
             "記録とDiscord通知のみ。再投稿はしていない。"))
    for f in new_rm:
        con.execute(
            "insert into pipeline_issues (kind, severity, title, detail, evidence, action_taken) "
            "values ('run_missing', %s, %s, %s, %s, %s)",
            (f["severity"], f["title"],
             "watch.py が、予定時刻+30分を過ぎても agent_runs に記録が無い朝の定期実行を検知。"
             "PCにログオンしていない・停止（ブルースクリーン等）・タスクの無効化などが考えられる"
             "（2026-10-18 は無人のまま朝の8タスクが全て走らなかった）。",
             json.dumps(f["evidence"], ensure_ascii=False),
             "記録とDiscord通知のみ。工程の手動実行はしていない。"))
    con.commit()
    lines = []
    if new_np:
        lines.append("⚠️ Threadsの投稿が予定時刻を過ぎても出ていません")
        lines += [f"・{f['title']}" for f in new_np]
        lines.append("PCが起動しているか、post ログ（scripts/threads/logs）をご確認ください。再投稿は自動ではしません。")
    if new_rm:
        lines.append("⚠️ 今日の朝の定期実行が走っていません（PCにログオンしていなかった可能性があります）")
        lines += [f"・{f['title']}" for f in new_rm]
        lines.append("今日の3本・点検・記事化が出ていない恐れがあります。PCにログオンし、必要な工程（/threads-run validate など）を手動で実行してください。")
    notify(chr(10).join(lines), "care")
    print("RESULT: partial")


if __name__ == "__main__":
    main()
