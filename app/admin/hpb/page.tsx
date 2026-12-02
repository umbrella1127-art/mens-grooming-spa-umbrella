import Link from "next/link";
import { Badge, Card, Empty } from "@/components/admin/board";
import RunReflections from "@/components/admin/RunReflections";
import HpbTrends from "@/components/admin/HpbTrends";
import { getHpbData, getHpbTrend, HPB_EVENTS } from "@/lib/admin/hpb";
import { getReflections } from "@/lib/admin/reflections";

const SEVERITY_TONE = {
  critical: "bad",
  warning: "warn",
  info: "info",
  good: "ok",
} as const;

const METRIC_LABEL: Record<string, string> = {
  customers_new: "新規",
  cpa: "新規1人あたりの掲載料",
  acr: "予約率(ACR)",
  review_posts: "口コミ数",
  blog_posts: "ブログ本数",
  style_photos_tagged: "名前付きのスタイル写真",
};

function fmtMetric(metric: string, v: number) {
  if (metric === "cpa") return `¥${Math.round(v).toLocaleString()}`;
  if (metric === "acr") return `${v}%`;
  if (metric === "customers_new") return `${v}人`;
  return `${v}`;
}

const STATUS_LABEL: Record<string, string> = {
  proposed: "提案中",
  adopted: "採用",
  done: "実施済み",
  dropped: "見送り",
};

export default async function HpbPage() {
  const [hpb, reflections] = await Promise.all([getHpbData(), getReflections("hpb")]);
  const trend = hpb.stores[0] ? await getHpbTrend(hpb.stores[0].code) : [];

  return (
    <div className="space-y-6">
      {!hpb.available ? (
        <Card eyebrow="STATUS" title="準備中">
          <Empty>
            集客KPI基盤のテーブルが読み取れません。Supabaseでマイグレーション 0027 を実行してください。
          </Empty>
        </Card>
      ) : hpb.stores.length === 0 ? (
        <Card eyebrow="STATUS" title="準備中">
          <Empty>
            店舗が未登録です。`scripts/hpb/config.json` を設定して `python scripts/hpb/db_migrate.py`
            を実行してください。
          </Empty>
        </Card>
      ) : (
        <>
          {trend.length > 0 && (
            <Card eyebrow="SALON REPORT" title="サロンレポートの推移と施策">
              <HpbTrends rows={trend} events={HPB_EVENTS} />
            </Card>
          )}

          <Card eyebrow="MONTHLY" title="月次推移(新規獲得・CPA)">
            {hpb.monthlyKpi.length === 0 ? (
              <Empty>
                まだ実績データがありません。Salon Report PDFを`data/hpb/&lt;store&gt;/inbox/`に入れて
                `/hpb-run`を実行してください。
              </Empty>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-left text-[12.5px]">
                  <thead>
                    <tr className="border-b border-beige text-[10.5px] uppercase tracking-wide text-greige">
                      <th className="py-2 pr-3 font-semibold">月号</th>
                      <th className="py-2 pr-3 font-semibold">新規獲得数</th>
                      <th className="py-2 pr-3 font-semibold">CPA</th>
                      <th className="py-2 pr-3 font-semibold">CVR</th>
                      <th className="py-2 pr-3 font-semibold">新規リピート率</th>
                      <th className="py-2 pr-3 font-semibold">状態</th>
                    </tr>
                  </thead>
                  <tbody>
                    {hpb.monthlyKpi.map((r) => (
                      <tr
                        key={`${r.store}-${r.month}`}
                        className="border-b border-beige/60 last:border-b-0"
                      >
                        <td className="py-2.5 pr-3 align-top">
                          <Link
                            href={`/admin/hpb/${r.month}`}
                            className="text-brown underline underline-offset-4"
                          >
                            {r.month}
                          </Link>
                        </td>
                        <td className="py-2.5 pr-3 align-top tabular-nums">
                          {r.customersNew ?? "—"}
                        </td>
                        <td className="py-2.5 pr-3 align-top tabular-nums">
                          {r.cpaYen ? `¥${r.cpaYen.toLocaleString()}` : "—"}
                        </td>
                        <td className="py-2.5 pr-3 align-top tabular-nums">
                          {r.cvr ?? "—"}
                        </td>
                        <td className="py-2.5 pr-3 align-top tabular-nums">
                          {r.newRepeatRate ?? "—"}
                        </td>
                        <td className="py-2.5 pr-3 align-top">
                          {r.dataStatus === "partial" ? (
                            <Badge tone="warn">締め前</Badge>
                          ) : (
                            <Badge tone="ok">確定</Badge>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <Card eyebrow="FINDINGS" title="所見(未確認)">
            {hpb.findings.length === 0 ? (
              <Empty>未確認の所見はありません。</Empty>
            ) : (
              <details>
                <summary className="cursor-pointer text-[12.5px] text-charcoal-light">
                  分析担当の所見を全部見る（{hpb.findings.length}件・文章）
                </summary>
              <ul className="mt-2 divide-y divide-beige/60">
                {hpb.findings.map((f) => (
                  <li key={f.id} className="py-2.5">
                    <div className="mb-1 flex flex-wrap items-baseline gap-2">
                      <Badge tone={SEVERITY_TONE[f.severity]}>{f.month}</Badge>
                      <span className="text-[12.5px] font-bold text-ink">
                        {f.title}
                      </span>
                    </div>
                    <p className="text-[12px] leading-relaxed text-charcoal-light">
                      {f.detail}
                    </p>
                  </li>
                ))}
              </ul>
              </details>
            )}
          </Card>

          <Card eyebrow="STRATEGY" title="次の打ち手(提案中・採用中)">
            {hpb.strategies.length === 0 ? (
              <Empty>提案中・採用中の施策はありません。</Empty>
            ) : (
              <ol className="grid gap-3 lg:grid-cols-2">
                {hpb.strategies.map((s) => (
                  <li key={s.id} className="rounded-sm border border-beige bg-paper px-4 py-3">
                    <div className="flex items-start gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brown text-[13px] font-bold text-paper">
                        {s.priority}
                      </span>
                      <div className="min-w-0">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <Badge tone={s.status === "adopted" ? "ok" : "info"}>
                            {STATUS_LABEL[s.status] ?? s.status}
                          </Badge>
                          <span className="text-[11px] text-greige">{s.month}の分析から</span>
                        </div>
                        <div className="text-[12.5px] font-bold leading-snug text-ink">{s.title}</div>
                        {s.targetMetric && s.baselineValue != null && s.targetValue != null && (
                          <div className="mt-2 text-[12px] text-charcoal">
                            <span className="text-greige">見る数字：</span>
                            {METRIC_LABEL[s.targetMetric] ?? s.targetMetric}{" "}
                            <span className="tabular-nums">{fmtMetric(s.targetMetric, s.baselineValue)}</span>
                            <span className="mx-1 text-brown">→</span>
                            <span className="tabular-nums font-bold">{fmtMetric(s.targetMetric, s.targetValue)}</span>
                          </div>
                        )}
                        <details className="mt-1.5">
                          <summary className="cursor-pointer text-[11.5px] text-charcoal-light">理由を見る</summary>
                          <p className="mt-1 text-[12px] leading-relaxed text-charcoal-light">{s.rationale}</p>
                        </details>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>

          <Card eyebrow="REPORTS" title="月次レポート">
            {hpb.reports.length === 0 ? (
              <Empty>まだレポートが作成されていません。</Empty>
            ) : (
              <ul className="flex flex-wrap gap-2">
                {hpb.reports.map((r) => (
                  <li key={`${r.store}-${r.month}`}>
                    <Link
                      href={`/admin/hpb/${r.month}`}
                      className="inline-block rounded-sm border border-beige px-3 py-1.5 text-[12.5px] text-charcoal hover:bg-paper-dark"
                    >
                      {r.month}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <RunReflections data={reflections} />
        </>
      )}
    </div>
  );
}
