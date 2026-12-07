# -*- coding: utf-8 -*-
"""Search Console の実績を毎日ためる（検索集客の土台。Claude不要）。

    python scripts/search/collect.py               # 直近10日分を取り直す（毎朝これ。site:daily が呼ぶ）
    python scripts/search/collect.py --days 480    # 初回：さかのぼれるだけ取り込む（Googleが持つのは約16か月）
    python scripts/search/collect.py status        # どこまで入っているか

Search Console の数字は2〜3日遅れて確定し、あとから補正もされる。だから毎回、取り込む期間を
いったん消して入れ直す（GA4 の scripts/site/daily.py と同じ考え方）。
月合計は集客KPIハブ用に channel_metrics(seo) へも入れる。
"""
import argparse
import json
import subprocess
import sys
from datetime import datetime, timedelta
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "hpb"))
from hpb_db import JST, PROJECT_ROOT, connect  # noqa: E402

LAG_DAYS = 2   # 当日と前日はまだ数字が出ない


def fetch(start, end):
    cmd = ["node", "--env-file=.env.local", "scripts/search/sc-daily.mjs", f"--start={start}", f"--end={end}"]
    res = subprocess.run(cmd, cwd=PROJECT_ROOT, capture_output=True, text=True, encoding="utf-8")
    if res.returncode != 0:
        raise RuntimeError(res.stderr.strip()[-800:] or "Search Console の取得に失敗しました")
    return json.loads(res.stdout or "{}")


def rollup_months(con, start, end):
    store = con.execute("SELECT code FROM stores WHERE active ORDER BY code LIMIT 1").fetchone()
    if not store:
        return
    for m in sorted({start.strftime("%Y-%m"), end.strftime("%Y-%m")}):
        row = con.execute(
            "SELECT COALESCE(SUM(clicks),0) clicks, COALESCE(SUM(impressions),0) impressions "
            "FROM search_queries_daily WHERE query='(all)' AND to_char(day,'YYYY-MM')=%s", (m,)).fetchone()
        for metric in ("clicks", "impressions"):
            con.execute(
                "INSERT INTO channel_metrics (store, channel, month, metric, value, source, updated_at) "
                "VALUES (%s,'seo',%s,%s,%s,'api',now()) ON CONFLICT (store, channel, month, metric) "
                "DO UPDATE SET value=EXCLUDED.value, source='api', updated_at=now()",
                (store["code"], m, metric, row[metric]))


def collect(con, days):
    end = datetime.now(JST).date() - timedelta(days=LAG_DAYS)
    start = end - timedelta(days=days - 1)
    data = fetch(start.isoformat(), end.isoformat())

    con.execute("DELETE FROM search_queries_daily WHERE day BETWEEN %s AND %s", (start, end))
    con.execute("DELETE FROM search_pages_daily WHERE day BETWEEN %s AND %s", (start, end))
    for table, col, rows in (("search_queries_daily", "query", data.get("queries", []) + data.get("totals", [])),
                             ("search_pages_daily", "page", data.get("pages", []))):
        if rows:
            con.cursor().executemany(
                f"INSERT INTO {table} (day, {col}, clicks, impressions, position, updated_at) "
                f"VALUES (%s,%s,%s,%s,%s,now()) ON CONFLICT (day, {col}) DO UPDATE SET "
                "clicks=EXCLUDED.clicks, impressions=EXCLUDED.impressions, position=EXCLUDED.position, updated_at=now()",
                [(r["day"], r["key"], round(r["clicks"]), round(r["impressions"]), r["position"]) for r in rows])
    rollup_months(con, start, end)
    con.commit()
    print(f"Search Console: {start}〜{end} を 検索語 {len(data.get('queries', []))}行 / "
          f"ページ {len(data.get('pages', []))}行 / 日別 {len(data.get('totals', []))}行 取り込みました")


def status(con):
    r = con.execute(
        "SELECT MIN(day) first_day, MAX(day) last_day, COUNT(DISTINCT day) days, "
        "COALESCE(SUM(clicks),0) clicks, COALESCE(SUM(impressions),0) impressions "
        "FROM search_queries_daily WHERE query='(all)'").fetchone()
    if not r["days"]:
        print("(まだ取り込んでいません)")
        return
    print(f"{r['first_day']}〜{r['last_day']}（{r['days']}日分） クリック {r['clicks']} / 表示 {r['impressions']}")
    n = con.execute("SELECT COUNT(DISTINCT query) n FROM search_queries_daily WHERE query<>'(all)'").fetchone()["n"]
    print(f"検索語の種類: {n}")


def main():
    ap = argparse.ArgumentParser(description="Search Console の日次取り込み")
    ap.add_argument("command", nargs="?", default="run", choices=["run", "status"])
    ap.add_argument("--days", type=int, default=10)
    a = ap.parse_args()
    con = connect()
    if a.command == "status":
        return status(con)
    collect(con, a.days)


if __name__ == "__main__":
    main()
