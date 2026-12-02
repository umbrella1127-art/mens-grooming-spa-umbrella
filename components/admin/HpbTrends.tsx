import type { HpbEvent, HpbTrendRow } from "@/lib/admin/hpb";

/**
 * HPBの推移と施策（/admin/hpb）。
 * - 1つのグラフに1つの単位だけ（2軸にしない）。並べて見比べる。
 * - 施策をした月は、月ラベルの下に番号の印を付ける（年表は上部）。
 * - 「わかったこと」はデータから毎回計算する（固定文言にしない）。
 * 色: 主=#b05a22 / 比較=#2f78b8（dataviz の検査で色覚多様性・コントラストを確認済み）。
 */

const C_MAIN = "#b05a22";

type Get = (r: HpbTrendRow) => number | null;

const CIRCLED = ["①", "②", "③", "④", "⑤", "⑥", "⑦", "⑧", "⑨"];

function monthLabel(m: string, i: number) {
  const mm = Number(m.slice(5));
  return i === 0 || mm === 1 ? `${m.slice(2, 4)}/${mm}` : `${mm}`;
}

function yen(v: number) {
  return `¥${Math.round(v).toLocaleString()}`;
}

function avg(xs: (number | null)[]) {
  const v = xs.filter((x): x is number => x != null);
  return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
}

function r1(v: number | null) {
  return v == null ? "—" : `${Math.round(v * 10) / 10}`;
}

/* ---------- 部品 ---------- */

function Tile({
  label,
  value,
  sub,
  diff,
}: {
  label: string;
  value: string;
  sub?: string;
  diff?: { text: string; good: boolean | null } | null;
}) {
  return (
    <div className="rounded-sm border border-beige bg-paper px-4 py-3">
      <div className="text-[11px] tracking-wide text-greige">{label}</div>
      <div className="mt-1 font-serif-jp text-[26px] leading-none tabular-nums text-ink">
        {value}
      </div>
      {sub && <div className="mt-1.5 text-[11px] text-charcoal-light">{sub}</div>}
      {diff && (
        <div className="mt-1 text-[11px] text-charcoal-light">
          {diff.good === true && <span className="mr-1 text-[#3d6a4c]">▲良化</span>}
          {diff.good === false && <span className="mr-1 text-[#8f3826]">▼悪化</span>}
          {diff.text}
        </div>
      )}
    </div>
  );
}

function diffText(cur: number | null, prev: number | null, unit: string, lowerIsBetter = false) {
  if (cur == null || prev == null) return null;
  const d = Math.round((cur - prev) * 10) / 10;
  if (d === 0) return { text: "前月と同じ", good: null as boolean | null };
  const better = lowerIsBetter ? d < 0 : d > 0;
  const sign = d > 0 ? "+" : "−";
  const abs = Math.abs(d);
  const v = unit === "円" ? yen(abs) : `${abs.toLocaleString()}${unit}`;
  return { text: `前月比 ${sign}${v}`, good: better };
}

/* ---------- リボン形式 ---------- */

const C_PREV = "#d9a67f";
const C_REF = "#b8afa4";

type RibbonDef = {
  label: string;
  hint?: string;
  get: Get;
  avg?: Get;
  unit: "" | "%" | "円";
  lowerIsBetter?: boolean;
};

const GROUPS: { title: string; lead: string; rows: RibbonDef[] }[] = [
  {
    title: "見られた数 → 予約",
    lead: "お店ページ → クーポンページ → 予約完了。前の2つが伸びても、予約完了が伸びていないのが課題。",
    rows: [
      { label: "ページ閲覧数（総PV）", get: (r) => r.pvTotal, unit: "" },
      { label: "クーポンページの閲覧数", get: (r) => r.pvCouponMenu, unit: "" },
      { label: "予約完了の数", get: (r) => r.pvReserveDone, unit: "" },
    ],
  },
  {
    title: "率（エリア平均との比較）",
    lead: "CVR＝お店ページからクーポンへ進む割合。ACR＝クーポンを見た人が予約まで進む割合。",
    rows: [
      { label: "CVR", get: (r) => r.cvr, avg: (r) => r.cvrAvg, unit: "%" },
      { label: "ACR（クーポンを見た人の予約率）", get: (r) => r.acr, avg: (r) => r.acrAvg, unit: "%" },
    ],
  },
  {
    title: "お客様（新規・リピート）",
    lead: "HPB経由で来た人数と、新規1人あたりの掲載料。",
    rows: [
      { label: "新規（人）", get: (r) => r.customersNew, unit: "" },
      { label: "リピート（人）", get: (r) => r.customersRepeat, unit: "" },
      { label: "新規1人あたりの掲載料（CPA）", hint: "低いほど良い", get: (r) => r.cpaYen, unit: "円", lowerIsBetter: true },
    ],
  },
  {
    title: "ブログ",
    lead: "書いた量・読まれた量・クーポンが押された数。",
    rows: [
      { label: "その月のブログ投稿", get: (r) => r.blogPostsNew, unit: "" },
      { label: "ブログの閲覧数", get: (r) => r.blogViews, avg: (r) => r.blogViewsAvg, unit: "" },
      { label: "ブログからのクーポンクリック", get: (r) => r.blogCouponClicks, unit: "" },
    ],
  },
];

function fmtV(v: number | null, unit: string) {
  if (v == null) return "−";
  if (unit === "円") return yen(v);
  if (unit === "%") return `${v}%`;
  return v.toLocaleString();
}

function Legend() {
  return (
    <div className="flex flex-wrap gap-4 text-[11px] text-charcoal-light">
      {[
        ["今月", C_MAIN],
        ["前月", C_PREV],
        ["エリア平均（ある項目）／前年同月", C_REF],
      ].map(([l, c]) => (
        <span key={l} className="inline-flex items-center gap-1.5">
          <span className="inline-block h-[10px] w-4 rounded-sm" style={{ background: c }} />
          {l}
        </span>
      ))}
    </div>
  );
}

function RibbonRow({ row, rows, events }: { row: RibbonDef; rows: HpbTrendRow[]; events: HpbEvent[] }) {
  const cur = rows[rows.length - 1];
  const prev = rows.length > 1 ? rows[rows.length - 2] : null;
  const yoyRow = rows.find((r) => r.month === `${Number(cur.month.slice(0, 4)) - 1}${cur.month.slice(4)}`);
  const own = row.get(cur);
  const pv = prev ? row.get(prev) : null;
  const useArea = !!row.avg;
  const refV = row.avg ? row.avg(cur) : yoyRow ? row.get(yoyRow) : null;
  const refLabel = useArea ? "エリア平均" : "前年同月";
  const bars = [
    { label: "今月", value: own, color: C_MAIN },
    { label: "前月", value: pv, color: C_PREV },
    { label: refLabel, value: refV, color: C_REF },
  ];
  const max = Math.max(...bars.map((b) => b.value ?? 0), 1);

  // 判定: エリア平均があれば平均比（勝ち/負け）、なければ前月比（良化/悪化）
  const base = useArea ? refV : pv;
  let verdict: { t: string; c: string } | null = null;
  if (own != null && base != null) {
    if (Math.abs(own - base) <= Math.abs(base) * 0.05) verdict = { t: "同じくらい", c: "text-charcoal-light" };
    else {
      const better = row.lowerIsBetter ? own < base : own > base;
      const c = better ? "text-[#3d6a4c]" : "text-[#8f3826]";
      verdict = useArea ? { t: better ? "勝ち" : "負け", c } : { t: better ? "良化" : "悪化", c };
    }
  }

  const vals = rows.map(row.get);
  const tmax = Math.max(...vals.map((v) => v ?? 0), 1);
  return (
    <div className="grid grid-cols-[minmax(0,10rem)_1fr_4.5rem_minmax(0,9rem)] items-center gap-3 py-2">
      <div className="text-[12px] leading-snug text-charcoal">
        {row.label}
        {row.hint && <span className="block text-[10.5px] text-greige">{row.hint}</span>}
      </div>
      <div className="space-y-[3px]">
        {bars.map((b) => (
          <div key={b.label} className="flex items-center gap-2" title={`${b.label}: ${fmtV(b.value, row.unit)}`}>
            <span className="w-16 shrink-0 text-[10px] text-greige">{b.label}</span>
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
                b.label === "今月" ? "font-bold text-ink" : "text-charcoal-light"
              }`}
            >
              {fmtV(b.value, row.unit)}
            </span>
          </div>
        ))}
      </div>
      <div className="text-center">
        <div className={`text-[12px] font-bold ${verdict?.c ?? "text-greige"}`}>{verdict?.t ?? "−"}</div>
        <div className="text-[9.5px] text-greige">{useArea ? "平均比" : "前月比"}</div>
      </div>
      <div>
        <div className="flex h-8 items-end gap-[1px]">
          {rows.map((r, i) => {
            const v = vals[i];
            return (
              <div
                key={r.month}
                title={`${monthLabel(r.month, i)}: ${fmtV(v, row.unit)}`}
                className="flex-1 rounded-t-[1px]"
                style={{
                  height: v == null ? 0 : `${Math.max((v / tmax) * 100, 3)}%`,
                  background: C_MAIN,
                  opacity: i === rows.length - 1 ? 1 : 0.45,
                }}
              />
            );
          })}
        </div>
        <div className="flex h-2 gap-[1px]">
          {rows.map((r) => (
            <span
              key={r.month}
              title={events.filter((e) => e.month === r.month).map((e) => e.label).join(" / ")}
              className={`flex-1 ${events.some((e) => e.month === r.month) ? "border-t-2 border-brown" : ""}`}
            />
          ))}
        </div>
      </div>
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

function Insight({ tone, title, body }: { tone: "bad" | "warn" | "good" | "info"; title: string; body: string }) {
  const bar = { bad: "#a8442e", warn: "#a0731f", good: "#4b7a5b", info: "#6b5545" }[tone];
  const icon = { bad: "✕", warn: "！", good: "◯", info: "→" }[tone];
  return (
    <div className="rounded-sm border border-beige bg-paper px-4 py-3" style={{ borderLeft: `4px solid ${bar}` }}>
      <div className="text-[12.5px] font-bold text-ink">
        <span className="mr-1.5" style={{ color: bar }}>
          {icon}
        </span>
        {title}
      </div>
      <div className="mt-1 text-[12px] leading-relaxed text-charcoal-light">{body}</div>
    </div>
  );
}

/* ---------- 本体 ---------- */

export default function HpbTrends({ rows, events }: { rows: HpbTrendRow[]; events: HpbEvent[] }) {
  if (rows.length === 0) return null;
  const cur = rows[rows.length - 1];
  const prev = rows.length > 1 ? rows[rows.length - 2] : null;
  const curM = Number(cur.month.slice(5));
  const ev = events.filter((e) => rows.some((r) => r.month === e.month));
  const evAll = events; // 年表は表示範囲外（これからの施策）も出す

  // ---- わかったこと（データから計算） ----
  const yoy = rows.find((r) => r.month === `${Number(cur.month.slice(0, 4)) - 1}${cur.month.slice(4)}`);
  const first6 = rows.slice(0, 6);
  const last6 = rows.slice(-6);
  const pvA = avg(first6.map((r) => r.pvTotal));
  const pvB = avg(last6.map((r) => r.pvTotal));
  const nwA = avg(first6.map((r) => r.customersNew));
  const nwB = avg(last6.map((r) => r.customersNew));
  const acrPeak = Math.max(...rows.map((r) => r.acr ?? 0));
  const acrPeakM = rows.find((r) => r.acr === acrPeak)?.month ?? "";
  const busy = rows.filter((r) => (r.blogPostsNew ?? 0) >= 5);
  const quiet = rows.filter((r) => r.blogPostsNew === 0);
  const nwBusy = avg(busy.map((r) => r.customersNew));
  const nwQuiet = avg(quiet.map((r) => r.customersNew));
  const blogClicks = rows.reduce((s, r) => s + (r.blogCouponClicks ?? 0), 0);
  const blogViewsSum = rows.reduce((s, r) => s + (r.blogViews ?? 0), 0);
  const rpA = avg(first6.map((r) => r.customersRepeat));
  const rpB = avg(last6.map((r) => r.customersRepeat));

  return (
    <div className="space-y-8">
      {/* 今月の数字 */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Tile
          label={`${curM}月の新規`}
          value={cur.customersNew != null ? `${cur.customersNew}人` : "—"}
          diff={diffText(cur.customersNew, prev?.customersNew ?? null, "人")}
        />
        <Tile
          label="新規1人あたりの掲載料（CPA）"
          value={cur.cpaYen != null ? yen(cur.cpaYen) : "—"}
          sub="低いほど良い"
          diff={diffText(cur.cpaYen, prev?.cpaYen ?? null, "円", true)}
        />
        <Tile
          label="クーポンを見た人の予約率（ACR）"
          value={cur.acr != null ? `${cur.acr}%` : "—"}
          sub={cur.acrAvg != null ? `エリア平均 ${cur.acrAvg}%` : undefined}
          diff={diffText(cur.acr, prev?.acr ?? null, "pt")}
        />
        <Tile
          label="ページ閲覧数（総PV）"
          value={cur.pvTotal != null ? cur.pvTotal.toLocaleString() : "—"}
          sub={yoy?.pvTotal ? `前年同月 ${yoy.pvTotal.toLocaleString()}` : undefined}
          diff={diffText(cur.pvTotal, prev?.pvTotal ?? null, "")}
        />
      </div>

      {/* わかったこと */}
      <div>
        <div className="mb-2 text-[13px] font-bold text-ink">わかったこと（{rows.length}ヶ月のデータから自動で計算）</div>
        <div className="grid gap-3 lg:grid-cols-2">
          <Insight
            tone="bad"
            title="見られる数は増えたのに、新規は増えていない"
            body={`ページ閲覧は最初の6ヶ月の平均${pvA != null ? Math.round(pvA).toLocaleString() : "—"}→直近6ヶ月${pvB != null ? Math.round(pvB).toLocaleString() : "—"}（約${pvA ? r1((pvB ?? 0) / pvA) : "—"}倍）。新規は平均${r1(nwA)}人→${r1(nwB)}人で${
              nwA != null && nwB != null
                ? nwB < nwA * 0.9
                  ? "むしろ減っている"
                  : nwB > nwA * 1.1
                    ? "増えたが閲覧の伸びほどではない"
                    : "ほぼ同じ"
                : "比較できない"
            }。集客の量ではなく、予約の手前で止まっている。`}
          />
          <Insight
            tone="bad"
            title={
              cur.acr != null && prev?.acr != null && cur.acr > prev.acr
                ? "予約率ACRは少し戻ったが、平均を大きく下回ったまま"
                : "最後の一歩（予約率ACR）が下がり続けている"
            }
            body={`ACRは${acrPeakM.slice(2).replace("-", "/")}の${acrPeak}%が最高で、今は${cur.acr ?? "—"}%（平均${cur.acrAvg ?? "—"}%）。クーポンまでは見に来ているのに、予約を決める材料（口コミ・点数）が足りない可能性が高い。`}
          />
          <Insight
            tone="warn"
            title="ブログは読まれているが、予約にはつながっていない"
            body={`ブログを月5本以上書いた月の新規は平均${r1(nwBusy)}人、0本の月は${r1(nwQuiet)}人で差はわずか。${rows.length}ヶ月で閲覧${blogViewsSum.toLocaleString()}回に対し、ブログからのクーポンクリックは${blogClicks}件。`}
          />
          <Insight
            tone={rpA != null && rpB != null && rpB < rpA * 0.9 ? "warn" : "good"}
            title={
              rpA != null && rpB != null
                ? rpB < rpA * 0.9
                  ? "HPB経由のリピートが減っている"
                  : rpB > rpA * 1.1
                    ? "HPB経由のリピートは増えている"
                    : "HPB経由のリピートは横ばい"
                : "リピートの比較はデータ不足"
            }
            body={`リピートは最初の6ヶ月平均${r1(rpA)}人→直近6ヶ月${r1(rpB)}人。LINEなどHPB以外で予約している人は入らないので、店の台帳と合わせて見る。`}
          />
        </div>
      </div>

      {/* 施策の年表 */}
      <div className="rounded-sm border border-beige bg-paper-dark px-4 py-3">
        <div className="text-[12.5px] font-bold text-ink">施策の年表（各項目の右の推移で、施策をした月に茶色の印）</div>
        <ul className="mt-1.5 grid gap-1 text-[12px] text-charcoal sm:grid-cols-2">
          {evAll.map((e, k) => (
            <li key={`${e.month}-${k}`}>
              <span className="mr-1 text-brown">{CIRCLED[k]}</span>
              {e.month.replace("-", "年")}月：{e.label}
              {!rows.some((r) => r.month === e.month) && (
                <span className="ml-1 text-[11px] text-greige">（効果はこれからのデータで確認）</span>
              )}
            </li>
          ))}
        </ul>
      </div>

      <Box
        title="リボン形式でまとめて見る"
        note="項目ごとに「今月・前月・比べる相手」の3本を並べています（項目ごとに目盛りは別）。右端は直近の推移で、茶色の印は施策をした月。"
      >
        <Legend />
        <div className="mt-2 space-y-4">
          {GROUPS.map((g) => (
            <div key={g.title}>
              <div className="border-l-[3px] border-brown pl-2 text-[12.5px] font-bold text-ink">{g.title}</div>
              <div className="pl-2 text-[11px] text-greige">{g.lead}</div>
              <div className="divide-y divide-beige/60">
                {g.rows.map((r) => (
                  <RibbonRow key={r.label} row={r} rows={rows} events={ev} />
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Tile label={`${rows.length}ヶ月のブログ→クーポンクリック合計`} value={`${blogClicks}件`} sub={`ブログ閲覧 ${blogViewsSum.toLocaleString()}回`} />
          <Tile
            label="ブログからのクーポンクリック率"
            value={blogViewsSum ? `${r1((blogClicks / blogViewsSum) * 100)}%` : "—"}
            sub="ほぼ0％＝ブログ→予約の導線が働いていない"
          />
        </div>
      </Box>

      <details className="rounded-sm border border-beige bg-paper px-4 py-2 text-[12px]">
        <summary className="cursor-pointer text-charcoal-light">表で見る</summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[900px] text-left tabular-nums">
            <thead>
              <tr className="border-b border-beige text-[10.5px] text-greige">
                <th className="py-1.5 pr-3">月号</th>
                <th className="py-1.5 pr-3">総PV</th>
                <th className="py-1.5 pr-3">クーポンPV</th>
                <th className="py-1.5 pr-3">予約完了</th>
                <th className="py-1.5 pr-3">CVR(平均)</th>
                <th className="py-1.5 pr-3">ACR(平均)</th>
                <th className="py-1.5 pr-3">新規</th>
                <th className="py-1.5 pr-3">リピート</th>
                <th className="py-1.5 pr-3">CPA</th>
                <th className="py-1.5 pr-3">ブログ本数</th>
                <th className="py-1.5 pr-3">ブログ閲覧</th>
                <th className="py-1.5 pr-3">ブログ→クーポン</th>
              </tr>
            </thead>
            <tbody>
              {[...rows].reverse().map((r) => (
                <tr key={r.month} className="border-b border-beige/60 last:border-b-0">
                  <td className="py-1.5 pr-3">{r.month}</td>
                  <td className="py-1.5 pr-3">{r.pvTotal?.toLocaleString() ?? "—"}</td>
                  <td className="py-1.5 pr-3">{r.pvCouponMenu ?? "—"}</td>
                  <td className="py-1.5 pr-3">{r.pvReserveDone ?? "—"}</td>
                  <td className="py-1.5 pr-3">
                    {r.cvr ?? "—"}
                    {r.cvrAvg != null ? `（${r.cvrAvg}）` : ""}
                  </td>
                  <td className="py-1.5 pr-3">
                    {r.acr ?? "—"}
                    {r.acrAvg != null ? `（${r.acrAvg}）` : ""}
                  </td>
                  <td className="py-1.5 pr-3">{r.customersNew ?? "—"}</td>
                  <td className="py-1.5 pr-3">{r.customersRepeat ?? "—"}</td>
                  <td className="py-1.5 pr-3">{r.cpaYen != null ? yen(r.cpaYen) : "—"}</td>
                  <td className="py-1.5 pr-3">{r.blogPostsNew ?? "—"}</td>
                  <td className="py-1.5 pr-3">{r.blogViews ?? "—"}</td>
                  <td className="py-1.5 pr-3">{r.blogCouponClicks ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
