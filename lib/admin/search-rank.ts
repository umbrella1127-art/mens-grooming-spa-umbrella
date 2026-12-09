// 狙いの検索語の「通常の検索での順位」を月ごとに出す。
// 元データは毎朝貯めている search_queries_daily（Search Console）。
// 月の平均順位は、表示回数で重みをつけた平均（表示が多い日の順位を重く見る）。
import { getServerClient } from "@/lib/supabase/server";

// 狙う検索語。「前橋 ヘッドスパ」が最優先（2026-12-04 井上さんと決定）。
export const TARGET_QUERIES = [
  "前橋 ヘッドスパ",
  "ヘッドスパ 前橋",
  "ヘッドスパ 前橋 メンズ",
  "前橋 理容室 メンズ",
  "前橋 メンズカット",
  "理容室 前橋",
  "前橋 バーバー",
] as const;

export interface RankCell {
  impressions: number;
  clicks: number;
  position: number | null;
}

export interface RankRow {
  query: string;
  byMonth: Record<string, RankCell>;
}

export interface SearchRankData {
  available: boolean;
  months: string[]; // 新しい順
  rows: RankRow[];
  lastDay: string | null;
}

const MONTHS_SHOWN = 4;

export async function getSearchRank(): Promise<SearchRankData> {
  const supabase = await getServerClient();

  const now = new Date();
  const monthsList: string[] = [];
  for (let i = 0; i < MONTHS_SHOWN; i++) {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1));
    monthsList.push(d.toISOString().slice(0, 7));
  }
  const from = `${monthsList[monthsList.length - 1]}-01`;

  const { data, error } = await supabase
    .from("search_queries_daily")
    .select("day, query, clicks, impressions, position")
    .in("query", [...TARGET_QUERIES])
    .gte("day", from)
    .limit(5000);

  if (error) return { available: false, months: monthsList, rows: [], lastDay: null };

  type Acc = { imp: number; clk: number; posWeighted: number };
  const acc = new Map<string, Map<string, Acc>>();
  let lastDay: string | null = null;
  for (const r of data ?? []) {
    const month = String(r.day).slice(0, 7);
    if (!lastDay || r.day > lastDay) lastDay = r.day;
    const byMonth = acc.get(r.query) ?? new Map<string, Acc>();
    const cur = byMonth.get(month) ?? { imp: 0, clk: 0, posWeighted: 0 };
    cur.imp += r.impressions ?? 0;
    cur.clk += r.clicks ?? 0;
    cur.posWeighted += (r.position ?? 0) * (r.impressions ?? 0);
    byMonth.set(month, cur);
    acc.set(r.query, byMonth);
  }

  const rows: RankRow[] = TARGET_QUERIES.map((query) => {
    const byMonth: Record<string, RankCell> = {};
    for (const month of monthsList) {
      const a = acc.get(query)?.get(month);
      byMonth[month] = a
        ? {
            impressions: a.imp,
            clicks: a.clk,
            position: a.imp > 0 ? a.posWeighted / a.imp : null,
          }
        : { impressions: 0, clicks: 0, position: null };
    }
    return { query, byMonth };
  });

  return { available: true, months: monthsList, rows, lastDay };
}
