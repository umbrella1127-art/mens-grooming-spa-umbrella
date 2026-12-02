// 集客KPI基盤（HPB分析）の管理画面向けデータ取得。
// 書き込みは scripts/hpb/*.py（ローカルPCから直接DB接続）が行う。ここは閲覧のみ。
// スキーマ: supabase/migrations/0027_kpi_analysis.sql、運用: scripts/hpb/GUIDE.md
import { getServerClient } from "@/lib/supabase/server";

export interface HpbStore {
  code: string;
  name: string;
  area: string | null;
  hpbCd: string | null;
  planCostYen: Record<string, number> | null;
  planCostNote: string | null;
}

export interface HpbMonthlyKpiRow {
  store: string;
  month: string;
  plan: string | null;
  planCostYen: number | null;
  customersNew: number | null;
  netReservations: number | null;
  salesManYen: number | null;
  unitPriceYen: number | null;
  cvr: number | null;
  acr: number | null;
  newRepeatRate: number | null;
  dataStatus: string;
  cpaYen: number | null;
}

export interface HpbFinding {
  id: number;
  store: string;
  month: string;
  severity: "critical" | "warning" | "info" | "good";
  title: string;
  detail: string;
  agent: string;
  ackedAt: string | null;
}

export interface HpbStrategy {
  id: number;
  store: string;
  month: string;
  priority: number;
  title: string;
  rationale: string;
  status: string;
  expectedEffect: string | null;
  targetMetric: string | null;
  baselineValue: number | null;
  targetValue: number | null;
}

export interface HpbReportSummary {
  store: string;
  month: string;
  title: string;
  headline: string | null;
  createdAt: string;
}

export interface HpbData {
  available: boolean;
  stores: HpbStore[];
  monthlyKpi: HpbMonthlyKpiRow[];
  findings: HpbFinding[];
  strategies: HpbStrategy[];
  reports: HpbReportSummary[];
}

function cpa(planCostYen: number | null, customersNew: number | null) {
  if (!planCostYen || !customersNew) return null;
  return Math.round(planCostYen / customersNew);
}

export async function getHpbData(): Promise<HpbData> {
  const supabase = await getServerClient();

  const [storesRes, kpiRes, findingsRes, strategiesRes, reportsRes] =
    await Promise.all([
      supabase.from("stores").select("*").eq("active", true),
      supabase
        .from("hpb_monthly_kpi")
        .select(
          "store, month, plan, plan_cost_yen, customers_new, net_reservations, sales_man_yen, unit_price_yen, cvr, acr, new_repeat_rate, data_status",
        )
        .order("month", { ascending: false })
        .limit(24),
      supabase
        .from("findings")
        .select("id, store, month, severity, title, detail, agent, acked_at")
        .eq("channel", "hpb")
        .is("acked_at", null)
        .order("created_at", { ascending: false })
        .limit(20),
      supabase
        .from("strategies")
        .select("id, store, month, priority, title, rationale, status, expected_effect, target_metric, baseline_value, target_value")
        .eq("channel", "hpb")
        .in("status", ["proposed", "adopted"])
        .order("priority", { ascending: true })
        .limit(20),
      supabase
        .from("analysis_reports")
        .select("store, month, title, headline, created_at")
        .eq("channel", "hpb")
        .order("month", { ascending: false })
        .limit(12),
    ]);

  const available = !storesRes.error;

  const stores: HpbStore[] = (storesRes.data ?? []).map((s) => ({
    code: s.code,
    name: s.name,
    area: s.area,
    hpbCd: s.hpb_cd,
    planCostYen: s.plan_cost_yen,
    planCostNote: s.plan_cost_note,
  }));

  const monthlyKpi: HpbMonthlyKpiRow[] = (kpiRes.data ?? []).map((r) => ({
    store: r.store,
    month: r.month,
    plan: r.plan,
    planCostYen: r.plan_cost_yen,
    customersNew: r.customers_new,
    netReservations: r.net_reservations,
    salesManYen: r.sales_man_yen,
    unitPriceYen: r.unit_price_yen,
    cvr: r.cvr,
    acr: r.acr,
    newRepeatRate: r.new_repeat_rate,
    dataStatus: r.data_status,
    cpaYen: cpa(r.plan_cost_yen, r.customers_new),
  }));

  const findings: HpbFinding[] = (findingsRes.data ?? []).map((f) => ({
    id: f.id,
    store: f.store,
    month: f.month,
    severity: f.severity,
    title: f.title,
    detail: f.detail,
    agent: f.agent,
    ackedAt: f.acked_at,
  }));

  const strategies: HpbStrategy[] = (strategiesRes.data ?? []).map((s) => ({
    id: s.id,
    store: s.store,
    month: s.month,
    priority: s.priority,
    title: s.title,
    rationale: s.rationale,
    status: s.status,
    expectedEffect: s.expected_effect,
    targetMetric: s.target_metric,
    baselineValue: s.baseline_value,
    targetValue: s.target_value,
  }));

  const reports: HpbReportSummary[] = (reportsRes.data ?? []).map((r) => ({
    store: r.store,
    month: r.month,
    title: r.title,
    headline: r.headline,
    createdAt: r.created_at,
  }));

  return { available, stores, monthlyKpi, findings, strategies, reports };
}

// 月次推移グラフ用（管理画面 /admin/hpb）。古い月→新しい月の順。
export interface HpbTrendRow {
  month: string;
  customersNew: number | null;
  customersRepeat: number | null;
  reservationsNew: number | null;
  reservationsRepeat: number | null;
  netReservations: number | null;
  cpaYen: number | null;
  pvTotal: number | null;
  pvCouponMenu: number | null;
  pvReserveDone: number | null;
  acr: number | null;
  acrAvg: number | null;
  cvr: number | null;
  cvrAvg: number | null;
  salesManYen: number | null;
  unitPriceYen: number | null;
  reviewPosts: number | null;
  blogPostsTotal: number | null;
  blogPostsNew: number | null; // その月に増えたブログ本数（累計の差）
  blogViews: number | null;
  blogViewsAvg: number | null;
  blogCouponClicks: number | null;
}

// 施策の年表（グラフの月ラベルの下に番号で印を付ける）。オーナー確認済みの事実だけを書く。
export interface HpbEvent {
  month: string;
  label: string;
}

export const HPB_EVENTS: HpbEvent[] = [
  { month: "2026-09", label: "営業枠を拡大（火・金の夜、土日）" },
  { month: "2026-09", label: "新規キャンペーン8,800円（〜10月）" },
  { month: "2026-09", label: "ブログ再開（9月7本・10月21本）" },
  { month: "2026-10", label: "クーポン名を悩み型に変更" },
  { month: "2026-11", label: "新規キャンペーン終了（10/31まで）" },
  { month: "2026-12", label: "HPBページの表記・特集・クーポン整理" },
];

export async function getHpbTrend(
  store: string,
  months = 24,
): Promise<HpbTrendRow[]> {
  const supabase = await getServerClient();
  const { data, error } = await supabase
    .from("hpb_monthly_kpi")
    .select(
      "month, plan_cost_yen, customers_new, customers_repeat, reservations_new, reservations_repeat, net_reservations, pv_total, pv_coupon_menu, pv_reserve_done, acr, acr_avg, cvr, cvr_avg, sales_man_yen, unit_price_yen, review_posts, blog_posts, blog_views, blog_views_avg, blog_coupon_clicks",
    )
    .eq("store", store)
    .order("month", { ascending: false })
    // 投稿数の差分を出すため1ヶ月多く読み、最後に落とす
    .limit(months + 1);
  if (error || !data) return [];
  const asc = [...data].reverse();
  const rows = asc
    .map((r, i) => ({
      month: r.month,
      customersNew: r.customers_new,
      customersRepeat: r.customers_repeat,
      reservationsNew: r.reservations_new,
      reservationsRepeat: r.reservations_repeat,
      netReservations: r.net_reservations,
      cpaYen: cpa(r.plan_cost_yen, r.customers_new),
      pvTotal: r.pv_total,
      pvCouponMenu: r.pv_coupon_menu,
      pvReserveDone: r.pv_reserve_done,
      acr: r.acr,
      acrAvg: r.acr_avg,
      cvr: r.cvr,
      cvrAvg: r.cvr_avg,
      salesManYen: r.sales_man_yen,
      unitPriceYen: r.unit_price_yen,
      reviewPosts: r.review_posts,
      blogPostsTotal: r.blog_posts,
      blogPostsNew:
        i > 0 && r.blog_posts != null && asc[i - 1].blog_posts != null
          ? Math.max(r.blog_posts - asc[i - 1].blog_posts, 0)
          : null,
      blogViews: r.blog_views,
      blogViewsAvg: r.blog_views_avg,
      blogCouponClicks: r.blog_coupon_clicks,
    }));
  return asc.length > months ? rows.slice(1) : rows;
}

export interface HpbReportDetail {
  store: string;
  month: string;
  title: string;
  headline: string | null;
  summaryMd: string | null;
  sections: { heading: string; body_md: string }[];
  kpi: Record<string, number | string>;
  createdAt: string;
}

export async function getHpbReport(
  month: string,
): Promise<HpbReportDetail | null> {
  const supabase = await getServerClient();
  const { data, error } = await supabase
    .from("analysis_reports")
    .select("store, month, title, headline, summary_md, sections, kpi, created_at")
    .eq("channel", "hpb")
    .eq("month", month)
    .limit(1)
    .maybeSingle();

  if (error || !data) return null;

  return {
    store: data.store,
    month: data.month,
    title: data.title,
    headline: data.headline,
    summaryMd: data.summary_md,
    sections: data.sections ?? [],
    kpi: data.kpi ?? {},
    createdAt: data.created_at,
  };
}

// ---- リボン（担当者から届く比較資料）。/admin/hpb/ribbon ----
export interface HpbRibbonMetric {
  month: string;
  metric: string;
  own: number | null;
  comp: number | null;
  area: number | null;
  unit: string | null;
  note: string | null;
}

export interface HpbCompetitor {
  month: string;
  name: string;
  isSelf: boolean;
  seats: string | null;
  reviews: number | null;
  blogs: number | null;
  styles: number | null;
  coupons: number | null;
  station: string | null;
}

export interface HpbSplitRow {
  month: string;
  reservationsNew: number | null;
  reservationsRepeat: number | null;
  unitPriceNew: number | null;
  unitPriceRepeat: number | null;
  salesNew: number | null;
  salesRepeat: number | null;
}

export interface HpbRibbonData {
  months: string[]; // リボン指標がある月（新しい順）
  latestMonth: string | null;
  metrics: HpbRibbonMetric[]; // latestMonth の分
  competitors: HpbCompetitor[]; // latestMonth の分
  split: HpbSplitRow[]; // 古い→新しい
}

export async function getHpbRibbon(store: string): Promise<HpbRibbonData> {
  const supabase = await getServerClient();
  const [mRes, cRes, sRes] = await Promise.all([
    supabase
      .from("hpb_ribbon_metrics")
      .select("month, metric, own_value, comp_avg, area_avg, unit, note")
      .eq("store", store)
      .order("month", { ascending: false }),
    supabase
      .from("hpb_competitor_stats")
      .select("month, salon_name, is_self, seats, reviews, blogs, styles, coupons, nearest_station")
      .eq("store", store)
      .order("month", { ascending: false }),
    supabase
      .from("hpb_monthly_kpi")
      .select(
        "month, reservations_new, reservations_repeat, unit_price_new_yen, unit_price_repeat_yen, sales_new_man_yen, sales_repeat_man_yen",
      )
      .eq("store", store)
      .order("month", { ascending: false })
      .limit(24),
  ]);
  const all = (mRes.data ?? []).map((r) => ({
    month: r.month,
    metric: r.metric,
    own: r.own_value,
    comp: r.comp_avg,
    area: r.area_avg,
    unit: r.unit,
    note: r.note,
  }));
  const months = [...new Set(all.map((m) => m.month))];
  const latestMonth = months[0] ?? null;
  const competitors = (cRes.data ?? [])
    .filter((c) => c.month === latestMonth)
    .map((c) => ({
      month: c.month,
      name: c.salon_name,
      isSelf: c.is_self,
      seats: c.seats,
      reviews: c.reviews,
      blogs: c.blogs,
      styles: c.styles,
      coupons: c.coupons,
      station: c.nearest_station,
    }));
  const split = (sRes.data ?? [])
    .filter((r) => r.reservations_new != null || r.reservations_repeat != null)
    .map((r) => ({
      month: r.month,
      reservationsNew: r.reservations_new,
      reservationsRepeat: r.reservations_repeat,
      unitPriceNew: r.unit_price_new_yen,
      unitPriceRepeat: r.unit_price_repeat_yen,
      salesNew: r.sales_new_man_yen,
      salesRepeat: r.sales_repeat_man_yen,
    }))
    .reverse();
  return {
    months,
    latestMonth,
    metrics: all.filter((m) => m.month === latestMonth),
    competitors,
    split,
  };
}
