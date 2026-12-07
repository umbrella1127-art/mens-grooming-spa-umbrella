// Search Console から「日 × 検索語」「日 × ページ」「日ごとの全体」を取り、JSONで標準出力に出す（読み取り専用）。
// DBへの保存は scripts/search/collect.py が行う（Node側にDBドライバが無いため役割を分けている）。
//   node --env-file=.env.local scripts/search/sc-daily.mjs --start=2026-11-01 --end=2026-11-30
// 出力: { "queries": [{day, key, clicks, impressions, position}], "pages": [...], "totals": [...] }
// 認証は lib/admin/searchconsole.ts と同じ（GA4_SERVICE_ACCOUNT_JSON、サイトは SEARCH_CONSOLE_SITE_URL か NEXT_PUBLIC_SITE_URL）。
import { GoogleAuth } from "google-auth-library";

const arg = (name) => {
  const hit = process.argv.slice(2).find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : undefined;
};
const start = arg("start");
const end = arg("end");
if (!start || !end) throw new Error("--start=YYYY-MM-DD --end=YYYY-MM-DD を指定してください");

const json = process.env.GA4_SERVICE_ACCOUNT_JSON;
const auth = new GoogleAuth({
  ...(json ? { credentials: JSON.parse(json) } : {}),
  scopes: ["https://www.googleapis.com/auth/webmasters.readonly"],
});
const client = await auth.getClient();
const siteUrl =
  process.env.SEARCH_CONSOLE_SITE_URL ??
  (process.env.NEXT_PUBLIC_SITE_URL ? `${process.env.NEXT_PUBLIC_SITE_URL}/` : null);
if (!siteUrl) throw new Error("SEARCH_CONSOLE_SITE_URL / NEXT_PUBLIC_SITE_URL が未設定です");

const PAGE_SIZE = 25000;

async function fetchAll(dimensions) {
  const out = [];
  for (let startRow = 0; ; startRow += PAGE_SIZE) {
    const res = await client.request({
      url: `https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(siteUrl)}/searchAnalytics/query`,
      method: "POST",
      data: { startDate: start, endDate: end, dimensions, rowLimit: PAGE_SIZE, startRow },
    });
    const rows = res.data.rows ?? [];
    for (const r of rows) {
      out.push({
        day: r.keys[0],
        key: r.keys[1] ?? "(all)",
        clicks: r.clicks ?? 0,
        impressions: r.impressions ?? 0,
        position: r.position ?? null,
      });
    }
    if (rows.length < PAGE_SIZE) return out;
  }
}

const origin = new URL(siteUrl).origin;
const pages = (await fetchAll(["date", "page"])).map((r) => ({
  ...r,
  key: r.key.startsWith(origin) ? r.key.slice(origin.length) || "/" : r.key,
}));

process.stdout.write(
  JSON.stringify({
    queries: await fetchAll(["date", "query"]),
    pages,
    totals: await fetchAll(["date"]),
  }),
);
