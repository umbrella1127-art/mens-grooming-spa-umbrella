import Link from "next/link";
import { Card, Empty } from "@/components/admin/board";
import ChannelFindings from "@/components/admin/ChannelFindings";
import { getChannelFindings } from "@/lib/admin/findings";
import { getSearchRank } from "@/lib/admin/search-rank";
import { getSearchConsoleData } from "@/lib/admin/searchconsole";

export const dynamic = "force-dynamic";

const PERIODS = [
  { days: 7, label: "7日" },
  { days: 28, label: "28日" },
  { days: 90, label: "90日" },
] as const;

export default async function SeoPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const params = await searchParams;
  const days = PERIODS.some((p) => String(p.days) === params.days)
    ? Number(params.days)
    : 28;
  const [sc, findings, rank] = await Promise.all([
    getSearchConsoleData(days),
    getChannelFindings(["seo"]),
    getSearchRank(),
  ]);

  return (
    <div className="space-y-6">
      <div className="border-b border-beige pb-4">
        <p className="mb-1 text-[10px] tracking-[0.2em] text-greige">SEO</p>
        <h1 className="font-serif-jp text-[20px] tracking-wide text-ink">
          検索パフォーマンス
        </h1>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="text-[12.5px] text-charcoal-light">
            {sc.available
              ? `${sc.rangeStart} 〜 ${sc.rangeEnd}（Search Console、確定まで2〜3日ラグあり）`
              : "検索順位・検索語句・クリック数(Google Search Console)"}
          </p>
          <div className="flex gap-1">
            {PERIODS.map((p) => (
              <Link
                key={p.days}
                href={`/admin/seo?days=${p.days}`}
                className={`rounded-sm px-2 py-0.5 text-[11.5px] tracking-wide transition-colors ${
                  days === p.days
                    ? "bg-brown text-paper"
                    : "border border-beige text-charcoal-light hover:bg-paper-dark"
                }`}
              >
                過去{p.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {findings.length > 0 && <ChannelFindings findings={findings} />}

      {rank.available && (
        <Card eyebrow="RANK" title="狙いの検索語の順位（通常の検索・月ごと）">
          <p className="mb-3 text-[12px] leading-relaxed text-charcoal-light">
            ホームページ・ブログの通常の検索結果での平均順位です（10位まで＝1ページ目）。
            地図つきのお店の一覧（Googleマップ側）の順位ではありません。
            表示回数が少ない語は、順位が大きくぶれます。
            {rank.lastDay ? `最新データは ${rank.lastDay} までです。` : ""}
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-beige text-[10.5px] uppercase tracking-wide text-greige">
                  <th className="py-2 pr-3 font-semibold">検索語</th>
                  {rank.months.map((m) => (
                    <th key={m} className="py-2 pr-3 font-semibold">
                      {m}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rank.rows.map((row) => (
                  <tr key={row.query} className="border-b border-beige/60 last:border-b-0">
                    <td className="py-2.5 pr-3 align-top">{row.query}</td>
                    {rank.months.map((m) => {
                      const c = row.byMonth[m];
                      return (
                        <td key={m} className="py-2.5 pr-3 align-top tabular-nums">
                          {c.position === null ? (
                            <span className="text-greige">—</span>
                          ) : (
                            <>
                              <span className="text-ink">{c.position.toFixed(1)}位</span>
                              <span className="ml-1 text-[11px] text-greige">
                                {Math.ceil(c.position / 10)}ページ目・表示{c.impressions}
                              </span>
                            </>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {!sc.available ? (
        <Card eyebrow="STATUS" title="未接続">
          <Empty>
            {sc.reason ?? "Search Consoleに接続できませんでした。"}
            {" "}Search Consoleの「設定 → ユーザーと権限」にga4-report@…のサービスアカウントを追加してください。
          </Empty>
        </Card>
      ) : (
        <>
          <Card eyebrow="SUMMARY" title="サマリー">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div>
                <p className="text-[10.5px] tracking-wide text-greige">クリック数</p>
                <p className="font-serif-jp text-[18px] tabular-nums text-ink">
                  {sc.totalClicks}
                </p>
              </div>
              <div>
                <p className="text-[10.5px] tracking-wide text-greige">表示回数</p>
                <p className="font-serif-jp text-[18px] tabular-nums text-ink">
                  {sc.totalImpressions}
                </p>
              </div>
              <div>
                <p className="text-[10.5px] tracking-wide text-greige">CTR</p>
                <p className="font-serif-jp text-[18px] tabular-nums text-ink">
                  {(sc.avgCtr * 100).toFixed(1)}%
                </p>
              </div>
              <div>
                <p className="text-[10.5px] tracking-wide text-greige">平均掲載順位</p>
                <p className="font-serif-jp text-[18px] tabular-nums text-ink">
                  {sc.avgPosition.toFixed(1)}
                </p>
              </div>
            </div>
          </Card>

          <Card eyebrow="QUERIES" title="検索語句(上位20件)">
            {sc.queries.length === 0 ? (
              <Empty>データがありません。</Empty>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[520px] text-left text-[12.5px]">
                  <thead>
                    <tr className="border-b border-beige text-[10.5px] uppercase tracking-wide text-greige">
                      <th className="py-2 pr-3 font-semibold">検索語句</th>
                      <th className="py-2 pr-3 font-semibold">クリック</th>
                      <th className="py-2 pr-3 font-semibold">表示回数</th>
                      <th className="py-2 pr-3 font-semibold">CTR</th>
                      <th className="py-2 pr-3 font-semibold">順位</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sc.queries.map((q) => (
                      <tr key={q.query} className="border-b border-beige/60 last:border-b-0">
                        <td className="py-2.5 pr-3 align-top">{q.query}</td>
                        <td className="py-2.5 pr-3 align-top tabular-nums">{q.clicks}</td>
                        <td className="py-2.5 pr-3 align-top tabular-nums">{q.impressions}</td>
                        <td className="py-2.5 pr-3 align-top tabular-nums">
                          {(q.ctr * 100).toFixed(1)}%
                        </td>
                        <td className="py-2.5 pr-3 align-top tabular-nums">
                          {q.position.toFixed(1)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card eyebrow="PAGES" title="ページ別(上位15件)">
            {sc.pages.length === 0 ? (
              <Empty>データがありません。</Empty>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[420px] text-left text-[12.5px]">
                  <thead>
                    <tr className="border-b border-beige text-[10.5px] uppercase tracking-wide text-greige">
                      <th className="py-2 pr-3 font-semibold">ページ</th>
                      <th className="py-2 pr-3 font-semibold">クリック</th>
                      <th className="py-2 pr-3 font-semibold">表示回数</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sc.pages.map((p) => (
                      <tr key={p.page} className="border-b border-beige/60 last:border-b-0">
                        <td className="py-2.5 pr-3 align-top">{p.page}</td>
                        <td className="py-2.5 pr-3 align-top tabular-nums">{p.clicks}</td>
                        <td className="py-2.5 pr-3 align-top tabular-nums">{p.impressions}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
