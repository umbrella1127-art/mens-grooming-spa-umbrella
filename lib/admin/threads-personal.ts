// 個人Threads（API未接続）のインサイト。画面から読み取ったJSONを analysis_reports に月ごとに保存し、ここで読む（閲覧のみ）。
// 書き込みは scripts/threads/personal_snapshot.py。
import { getServerClient } from "@/lib/supabase/server";

export const THEME_LABEL = {
  men: "男性客向け（ヘッドスパ・身だしなみ）",
  biz: "同業・経営の話",
  local: "前橋・群馬の話題",
  life: "日常・考え方",
  ball: "野球・トレーニング",
} as const;
export type Theme = keyof typeof THEME_LABEL;

type Pairs = [string, number][];
export interface Audience {
  age: Pairs;
  gender: Pairs;
  city: Pairs;
  interests: Pairs;
}

/** [投稿コード, "MM-DDTHH:mm", いいね, 返信, 再投稿, 閲覧, テーマ, 冒頭] */
type PostRow = [string, string, number, number, number, number, Theme, string];

export interface PostDetail {
  profile: number;
  viewers: number;
  follows: number;
  sources: string;
}

export interface Snapshot {
  account: string;
  capturedOn: string;
  month: string;
  periodFrom: string;
  periodTo: string;
  overview: {
    views: number;
    viewsChangePct: number;
    viewers: number;
    viewersChangePct: number;
    netFollowers: number;
    followers: number;
    interactions: number;
    interactionsChangePct: number;
    followerViewers: number;
    nonFollowerViewers: number;
  };
  activeTimes: { label: string; viewers: number }[];
  audience: { viewers: Audience; followers: Audience };
  posts: PostRow[];
  details: Record<string, PostDetail>;
  findings: { title: string; body: string }[];
  actions: { title: string; body: string }[];
}

export interface Post {
  code: string;
  at: string;
  likes: number;
  replies: number;
  reposts: number;
  views: number;
  theme: Theme;
  head: string;
  detail: PostDetail | null;
}

export interface Group {
  label: string;
  count: number;
  medianViews: number;
  totalViews: number;
  reactionsPer1k: number | null;
}

export interface PersonalReport {
  snapshot: Snapshot;
  /** 閲覧の多い順 */
  posts: Post[];
  days: { day: string; views: number; posts: number }[];
  average: number;
  median: number;
  top3Share: number;
  byTheme: Group[];
  byTime: Group[];
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const median = (xs: number[]) => {
  if (xs.length === 0) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return Math.round(s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2);
};

const TIME_SLOTS: { label: string; has: (h: number) => boolean }[] = [
  { label: "朝（5〜11時）", has: (h) => h >= 5 && h < 11 },
  { label: "昼（11〜16時）", has: (h) => h >= 11 && h < 16 },
  { label: "夕（16〜21時）", has: (h) => h >= 16 && h < 21 },
  { label: "夜（21〜5時）", has: (h) => h >= 21 || h < 5 },
];

function group(label: string, ps: Post[]): Group {
  const total = sum(ps.map((p) => p.views));
  const reactions = sum(ps.map((p) => p.likes + p.replies + p.reposts));
  return {
    label,
    count: ps.length,
    medianViews: median(ps.map((p) => p.views)),
    totalViews: total,
    reactionsPer1k: total ? (reactions / total) * 1000 : null,
  };
}

export function buildReport(s: Snapshot): PersonalReport {
  const posts: Post[] = s.posts
    .map(([code, at, likes, replies, reposts, views, theme, head]) => ({
      code,
      at,
      likes,
      replies,
      reposts,
      views,
      theme,
      head,
      detail: s.details[code] ?? null,
    }))
    .sort((a, b) => b.views - a.views);

  // 期間の全日を並べる（投稿の無い日も0で出す）
  const days: PersonalReport["days"] = [];
  const end = Date.parse(s.periodTo);
  for (let t = Date.parse(s.periodFrom); t <= end; t += 86400_000) {
    const day = new Date(t).toISOString().slice(5, 10);
    const ps = posts.filter((p) => p.at.startsWith(day));
    days.push({ day, views: sum(ps.map((p) => p.views)), posts: ps.length });
  }
  // 集計は期間内の投稿だけ（期間のあとに出した投稿は一覧にだけ載せる）
  const inPeriod = posts.filter((p) => days.some((d) => p.at.startsWith(d.day)));
  const views = inPeriod.map((p) => p.views);
  const total = sum(views);

  return {
    snapshot: s,
    posts,
    days,
    average: views.length ? Math.round(total / views.length) : 0,
    median: median(views),
    top3Share: total ? Math.round((sum(views.slice(0, 3)) / total) * 100) : 0,
    byTheme: (Object.keys(THEME_LABEL) as Theme[])
      .map((k) => group(THEME_LABEL[k], inPeriod.filter((p) => p.theme === k)))
      .filter((g) => g.count > 0)
      .sort((a, b) => b.medianViews - a.medianViews),
    byTime: TIME_SLOTS.map((t) =>
      group(t.label, inPeriod.filter((p) => t.has(Number(p.at.slice(6, 8))))),
    ),
  };
}

export async function getPersonalThreads(month?: string) {
  const supabase = await getServerClient();
  const { data, error } = await supabase
    .from("analysis_reports")
    .select("month, kpi")
    .eq("channel", "threads_personal")
    .order("month", { ascending: false })
    .limit(12);
  if (error || !data || data.length === 0) return { months: [] as string[], report: null };
  const row = data.find((r) => r.month === month) ?? data[0];
  return {
    months: data.map((r) => r.month as string).reverse(),
    report: buildReport(row.kpi as Snapshot),
  };
}
