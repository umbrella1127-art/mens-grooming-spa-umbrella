# -*- coding: utf-8 -*-
"""個人Threads（API未接続）のインサイトを、画面から読み取ったJSONで保存する。

    python scripts/threads/personal_snapshot.py data/threads_personal/YYYY-MM-DD.json

保存先は analysis_reports（channel='threads_personal'、月ごとに1行。同じ月は上書き）。
描画は /admin/threads（lib/admin/threads-personal.ts）。JSONの形は data/threads_personal/ の最新を参照。
"""
import json
import sys
from pathlib import Path

from psycopg.types.json import Json

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "hpb"))
from hpb_db import connect  # noqa: E402


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    d = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    for key in ("account", "capturedOn", "month", "periodFrom", "periodTo", "overview", "audience", "posts"):
        if key not in d:
            sys.exit(f"JSONに {key} がありません")
    con = connect()
    store = con.execute("SELECT code FROM stores WHERE active ORDER BY code LIMIT 1").fetchone()
    if not store:
        sys.exit("有効な店舗がありません")
    con.execute(
        "INSERT INTO analysis_reports (store, channel, month, title, kpi, updated_at) "
        "VALUES (%s,'threads_personal',%s,%s,%s,now()) ON CONFLICT (store, channel, month) "
        "DO UPDATE SET title=EXCLUDED.title, kpi=EXCLUDED.kpi, updated_at=now()",
        (store["code"], d["month"], f"個人Threads {d['periodFrom']}〜{d['periodTo']}", Json(d)))
    con.commit()
    print(f"保存しました: {d['month']}（投稿{len(d['posts'])}本、閲覧{d['overview']['views']:,}）")


if __name__ == "__main__":
    main()
