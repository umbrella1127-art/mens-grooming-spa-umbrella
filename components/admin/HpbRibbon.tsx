import type { HpbCompetitor, HpbRibbonData, HpbRibbonMetric, HpbSplitRow } from "@/lib/admin/hpb";

/**
 * リボン（担当者から届く比較資料）の見える化（/admin/hpb/ribbon）。
 * 比較の基準はリボンの「小エリア」。サロンレポートの平均（中エリア）とは基準が違うので混ぜない。
 * 色: 自店=#b05a22 / 比較サロン平均=#2f78b8 / エリア平均=グレー（参照線）。
 */

const C_OWN = "#b05a22";
const C_COMP = "#2f78b8";
const C_AREA = "#b8afa4";

type Row = { key: string; label: string; higherIsBetter: boolean; hint?: string };

const GROUPS: { title: string; lead: string; rows: Row[] }[] = [
  {
    title: "予約につながる力",
    lead: "見られた後に予約まで進むか。",
    rows: [
      { key: "acr", label: "ACR（クーポンを見た人の予約率）", higherIsBetter: true },
      { key: "cvr", label: "CVR（お店ページ→クーポン）", higherIsBetter: true },
      { key: "salon_top_pv", label: "サロンTOPの閲覧数", higherIsBetter: true },
    ],
  },
  {
    title: "信頼（口コミ）",
    lead: "初めての人が決める材料。点数は1年以内の口コミがないと表示されない。",
    rows: [
      { key: "review_total", label: "口コミの総数", higherIsBetter: true },
      { key: "review_month_posts", label: "その月の口コミ投稿", higherIsBetter: true, hint: "自店は「−」＝0件" },
      { key: "review_reply_rate", label: "口コミへの返信率", higherIsBetter: true },
    ],
  },
  {
    title: "品ぞろえ（クーポン・スタイル）",
    lead: "選べる数。新規向けの入口の数も見る。",
    rows: [
      { key: "coupon_count", label: "クーポン数", higherIsBetter: true },
      { key: "coupon_label_new", label: "新規向けクーポン", higherIsBetter: true },
      { key: "coupon_label_repeat", label: "再来向けクーポン", higherIsBetter: true },
      { key: "style_count", label: "スタイル写真の数", higherIsBetter: true },
    ],
  },
  {
    title: "発信（ブログ）",
    lead: "量は十分。予約につながっているかはサロンレポート側で確認。",
    rows: [
      { key: "blog_month_posts", label: "その月のブログ投稿", higherIsBetter: true },
      { key: "blog_coupon_rate", label: "ブログにクーポンを付けた割合", higherIsBetter: true },
    ],
  },
  {
    title: "空き枠と単価",
    lead: "空きがあるうちは新規を増やしてよい。単価は比較サロンより高い。",
    rows: [
      { key: "capacity_remaining_rate", label: "残キャパ率（空き枠の割合）", higherIsBetter: false, hint: "高い＝空きが多い" },
      { key: "weekend_inventory_avg", label: "土日の予約できる枠（平均）", higherIsBetter: true },
      { key: "avg_booking_amount_new", label: "新規の平均予約金額", higherIsBetter: true },
      { key: "avg_booking_amount_repeat", label: "リピートの平均予約金額", higherIsBetter: true },
    ],
  },
];

function fmt(v: number | null, unit: string | null) {
  if (v == null) return "−";
  if (unit === "円") return `¥${Math.round(v).toLocaleString()}`;
  if (unit === "%") return `${v}%`;
  const n = Number.isInteger(v) ? v.toLocaleString() : `${v}`;
  return `${n}${unit && unit !== "PV" ? unit : ""}`;
}

function verdict(m: HpbRibbonMetric, higher: boolean) {
  const ref = m.comp ?? m.area;
  const own = m.own ?? (m.metric === "review_month_posts" ? 0 : null);
  if (own == null || ref == null) return null;
  if (Math.abs(own - ref) <= Math.abs(ref) * 0.05) return { t: "同じくらい", c: "text-charcoal-light" };
  const better = higher ? own > ref : own < ref;
  return better ? { t: "勝ち", c: "text-[#3d6a4c]" } : { t: "負け", c: "text-[#8f3826]" };
}

function CompareRow({ m, row }: { m: HpbRibbonMetric; row: Row }) {
  const own = m.own ?? (m.metric === "review_month_posts" ? 0 : null);
  const vals = [own, m.comp, m.area];
  const max = Math.max(...vals.map((v) => v ?? 0), 1);
  const v = verdict(m, row.higherIsBetter);
  const bars: { label: string; value: number | null; color: string }[] = [
    { label: "自店", value: own, color: C_OWN },
    { label: "比較サロン", value: m.comp, color: C_COMP },
    { label: "エリア", value: m.area, color: C_AREA },
  ];
  return (
    <div className="grid grid-cols-[minmax(0,11rem)_1fr_3.5rem] items-center gap-3 py-2">
      <div className="text-[12px] leading-snug text-charcoal">
        {row.label}
        {row.hint && <span className="block text-[10.5px] text-greige">{row.hint}</span>}
      </div>
      <div className="space-y-[3px]">
        {bars.map((b) => (
          <div key={b.label} className="flex items-center gap-2" title={`${b.label}: ${fmt(b.value, m.unit)}`}>
            <span className="w-14 shrink-0 text-[10px] text-greige">{b.label}</span>
            <div className="h-[10px] flex-1">
              {b.value != null && (
                <div
                  className="h-full rounded-r-[3px]"
                  style={{ width: `${Math.max((b.value / max) * 100, 1)}%`, background: b.color }}
                />
              )}
            </div>
            <span
              className={`w-16 shrink-0 text-right text-[11px] tabular-nums ${
                b.label === "自店" ? "font-bold text-ink" : "text-charcoal-light"
              }`}
            >
              {fmt(b.value, m.unit)}
            </span>
          </div>
        ))}
      </div>
      <div className={`text-center text-[12px] font-bold ${v?.c ?? "text-greige"}`}>{v?.t ?? "−"}</div>
    </div>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap gap-4 text-[11px] text-charcoal-light">
      {[
        ["自店", C_OWN],
        ["比較サロン平均（リボンが選んだ近くの5店）", C_COMP],
        ["エリア平均（小エリア・同プラン）", C_AREA],
      ].map(([l, c]) => (
        <span key={l} className="inline-flex items-center gap-1.5">
          <span className="inline-block h-[10px] w-4 rounded-sm" style={{ background: c }} />
          {l}
        </span>
      ))}
    </div>
  );
}

function Competitors({ list }: { list: HpbCompetitor[] }) {
  const maxRev = Math.max(...list.map((c) => c.reviews ?? 0), 1);
  const sorted = [...list].sort((a, b) => (b.isSelf ? 1 : 0) - (a.isSelf ? 1 : 0) || (b.reviews ?? 0) - (a.reviews ?? 0));
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[680px] text-left text-[12px]">
        <thead>
          <tr className="border-b border-beige text-[10.5px] text-greige">
            <th className="py-1.5 pr-3">サロン</th>
            <th className="w-[34%] py-1.5 pr-3">口コミ数</th>
            <th className="py-1.5 pr-3 text-right">スタイル</th>
            <th className="py-1.5 pr-3 text-right">クーポン</th>
            <th className="py-1.5 pr-3 text-right">ブログ</th>
            <th className="py-1.5 pr-3">席</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((c) => (
            <tr key={c.name} className={`border-b border-beige/60 last:border-b-0 ${c.isSelf ? "bg-[#f7ece4]" : ""}`}>
              <td className="py-2 pr-3">
                <span className={c.isSelf ? "font-bold text-ink" : "text-charcoal"}>
                  {c.isSelf ? "自店（umbrella）" : c.name}
                </span>
                {c.station && <span className="ml-1 text-[10.5px] text-greige">{c.station}</span>}
              </td>
              <td className="py-2 pr-3">
                <div className="flex items-center gap-2">
                  <div className="h-[10px] flex-1">
                    <div
                      className="h-full rounded-r-[3px]"
                      style={{
                        width: `${Math.max(((c.reviews ?? 0) / maxRev) * 100, 0.8)}%`,
                        background: c.isSelf ? C_OWN : C_COMP,
                      }}
                    />
                  </div>
                  <span className="w-12 text-right tabular-nums">{c.reviews?.toLocaleString() ?? "−"}</span>
                </div>
              </td>
              <td className="py-2 pr-3 text-right tabular-nums">{c.styles?.toLocaleString() ?? "−"}</td>
              <td className="py-2 pr-3 text-right tabular-nums">{c.coupons ?? "−"}</td>
              <td className="py-2 pr-3 text-right tabular-nums">{c.blogs ?? "−"}</td>
              <td className="py-2 pr-3 text-charcoal-light">{c.seats ?? "−"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SplitBars({ rows }: { rows: HpbSplitRow[] }) {
  const tot = rows.map((r) => (r.reservationsNew ?? 0) + (r.reservationsRepeat ?? 0));
  const max = Math.max(...tot, 1);
  return (
    <div>
      <div className="flex h-36 items-end gap-[3px] border-b border-beige">
        {rows.map((r, i) => {
          const n = r.reservationsNew ?? 0;
          const rp = r.reservationsRepeat ?? 0;
          return (
            <div
              key={r.month}
              title={`${r.month}: 新規${n}件 / リピート${rp}件`}
              className="flex h-full flex-1 flex-col items-center justify-end"
            >
              <span className="mb-0.5 text-[10px] tabular-nums text-charcoal-light">{tot[i]}</span>
              <div className="flex w-full max-w-8 flex-col gap-[2px]" style={{ height: `${(tot[i] / max) * 85}%` }}>
                <div className="rounded-t-[3px]" style={{ flex: rp, background: C_COMP }} />
                <div style={{ flex: n, background: C_OWN }} />
              </div>
            </div>
          );
        })}
      </div>
      <MonthAxis months={rows.map((r) => r.month)} />
    </div>
  );
}

function PriceBars({ rows }: { rows: HpbSplitRow[] }) {
  const max = Math.max(...rows.flatMap((r) => [r.unitPriceNew ?? 0, r.unitPriceRepeat ?? 0]), 1);
  return (
    <div>
      <div className="flex h-36 items-end gap-[3px] border-b border-beige">
        {rows.map((r) => (
          <div
            key={r.month}
            title={`${r.month}: 新規 ${r.unitPriceNew ? `¥${r.unitPriceNew.toLocaleString()}` : "−（新規0人）"} / リピート ${
              r.unitPriceRepeat ? `¥${r.unitPriceRepeat.toLocaleString()}` : "−"
            }`}
            className="flex h-full flex-1 items-end justify-center gap-[2px]"
          >
            <div
              className="w-1/2 max-w-4 rounded-t-[3px]"
              style={{ height: `${((r.unitPriceNew ?? 0) / max) * 100}%`, background: C_OWN }}
            />
            <div
              className="w-1/2 max-w-4 rounded-t-[3px]"
              style={{ height: `${((r.unitPriceRepeat ?? 0) / max) * 100}%`, background: C_COMP }}
            />
          </div>
        ))}
      </div>
      <MonthAxis months={rows.map((r) => r.month)} />
    </div>
  );
}

function MonthAxis({ months }: { months: string[] }) {
  return (
    <div className="mt-1 flex gap-[3px]">
      {months.map((m, i) => {
        const mm = Number(m.slice(5));
        return (
          <span key={m} className="flex-1 text-center text-[10px] tabular-nums text-greige">
            {i === 0 || mm === 1 ? `${m.slice(2, 4)}/${mm}` : mm}
          </span>
        );
      })}
    </div>
  );
}

function Box({ title, note, children }: { title: string; note?: string; children: React.ReactNode }) {
  return (
    <section className="rounded-sm border border-beige bg-paper px-4 py-3">
      <div className="text-[13px] font-bold text-ink">{title}</div>
      {note && <div className="mt-0.5 text-[11.5px] leading-snug text-charcoal-light">{note}</div>}
      <div className="mt-3">{children}</div>
    </section>
  );
}

export default function HpbRibbon({ data }: { data: HpbRibbonData }) {
  const byKey = new Map(data.metrics.map((m) => [m.metric, m]));
  const fill = byKey.get("capacity_fill_rate_all")?.own ?? null;
  const fillW = byKey.get("capacity_fill_rate_weekend")?.own ?? null;
  const slots = byKey.get("capacity_slots_all")?.own ?? null;
  const lastReview = byKey.get("last_review_date")?.note?.match(/\d{4}-\d{2}-\d{2}/)?.[0];
  const score = byKey.get("review_score");

  // 勝ち負けの集計
  const tally = GROUPS.flatMap((g) => g.rows)
    .map((r) => {
      const m = byKey.get(r.key);
      return m ? verdict(m, r.higherIsBetter)?.t : null;
    })
    .filter(Boolean);
  const wins = tally.filter((t) => t === "勝ち").length;
  const loses = tally.filter((t) => t === "負け").length;

  return (
    <div className="space-y-6">
      <div className="rounded-sm border border-beige bg-paper-dark px-4 py-3 text-[12px] leading-relaxed text-charcoal">
        <b>リボン {data.latestMonth ? `${Number(data.latestMonth.slice(5))}月の実績` : ""}</b>
        （届いているリボン: {data.months.length}回分）。比べる相手はリボンの<b>小エリア</b>
        です。サロンレポートの「エリア平均」（中エリア）とは数字が違うので、並べて比べないでください。
        リボンは3ヶ月に1回、HPBの担当者に依頼すると届きます。
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile label="比較サロンに勝っている項目" value={`${wins}`} sub={`負け ${loses}`} />
        <Tile
          label="口コミの点数"
          value={score?.own != null ? `${score.own}` : "表示なし"}
          sub={`比較サロン ${score?.comp ?? "−"}点${lastReview ? ` / 最後の口コミ ${lastReview}` : ""}`}
        />
        <Tile label="埋まり率（全日）" value={fill != null ? `${fill}%` : "−"} sub={fillW != null ? `土日 ${fillW}%` : undefined} />
        <Tile label="提供した予約枠" value={slots != null ? `${slots}枠` : "−"} sub="空きがあるうちは新規を増やせる" />
      </div>

      <Box title="比較サロン・エリアとの差" note="項目ごとに、自店・比較サロン平均・エリア平均の3本を並べています（項目ごとに目盛りは別）。">
        <Legend />
        <div className="mt-2 space-y-4">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <div className="border-l-[3px] border-brown pl-2 text-[12.5px] font-bold text-ink">{g.title}</div>
              <div className="pl-2 text-[11px] text-greige">{g.lead}</div>
              <div className="divide-y divide-beige/60">
                {g.rows.map((r) => {
                  const m = byKey.get(r.key);
                  return m ? <CompareRow key={r.key} m={m} row={r} /> : null;
                })}
              </div>
            </div>
          ))}
        </div>
      </Box>

      {data.competitors.length > 0 && (
        <Box title="比較サロン5店との並び" note="リボンが自店と比べる相手として選んだ近くのサロン。口コミ数の差がいちばん大きい。">
          <Competitors list={data.competitors} />
        </Box>
      )}

      {data.split.length > 0 && (
        <div className="grid gap-3 lg:grid-cols-2">
          <Box title="予約の内訳（新規・リピート）" note="リボンにしか載っていない数字（暦月）。">
            <div className="mb-2 flex gap-4 text-[11px] text-charcoal-light">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-[10px] w-4 rounded-sm" style={{ background: C_OWN }} />
                新規
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-[10px] w-4 rounded-sm" style={{ background: C_COMP }} />
                リピート
              </span>
            </div>
            <SplitBars rows={data.split} />
          </Box>
          <Box title="1人あたりの予約金額（新規・リピート）" note="新規0人の月は新規の棒なし。">
            <div className="mb-2 flex gap-4 text-[11px] text-charcoal-light">
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-[10px] w-4 rounded-sm" style={{ background: C_OWN }} />
                新規
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="inline-block h-[10px] w-4 rounded-sm" style={{ background: C_COMP }} />
                リピート
              </span>
            </div>
            <PriceBars rows={data.split} />
          </Box>
        </div>
      )}
    </div>
  );
}

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-sm border border-beige bg-paper px-4 py-3">
      <div className="text-[11px] tracking-wide text-greige">{label}</div>
      <div className="mt-1 font-serif-jp text-[24px] leading-none tabular-nums text-ink">{value}</div>
      {sub && <div className="mt-1.5 text-[11px] text-charcoal-light">{sub}</div>}
    </div>
  );
}
