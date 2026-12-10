// 年末特別営業（2026-12-15〜12-31）のお知らせ。
// 2026-12-10 井上さん確定:
//   12/15〜12/25 平日 13:00〜23:00（土日は通常どおり 10:00〜19:00）
//   12/26〜12/31 毎日 10:00〜23:00
//   12/17（木）はお休み（2026-12-10 井上さん）
//   1/1〜1/3 休業
// 表示はここだけを情報源にし、終了日時を過ぎると自動で消える（ページは revalidate=3600 で定期再生成）。
// Googleマップの「特別営業時間」も同じ内容で登録済み。変えるときは両方直す。

/** お知らせを出し始める日時（告知のため期間開始前から出す） */
export const YEAREND_SHOW_FROM = new Date("2026-12-10T00:00:00+09:00");
export const YEAREND_END = new Date("2026-12-31T23:59:59+09:00");

export function isYearEndHoursActive(now: Date = new Date()) {
  return now >= YEAREND_SHOW_FROM && now <= YEAREND_END;
}

export const YEAREND_HOURS = {
  en: "YEAR-END HOURS",
  heading: "年末特別営業",
  periodNote: "12/15〜12/31（12/17（木）はお休み）",
  rows: [
    { label: "12/15〜12/25", sub: "平日", hours: "13:00 – 23:00", strong: true },
    { label: "", sub: "土日", hours: "10:00 – 19:00", strong: false },
    { label: "12/26〜12/31", sub: "毎日", hours: "10:00 – 23:00", strong: true },
  ],
  newYear: "12/17（木）と、1/1〜1/3はお休みです。",
  body: "年内に一度整えておきたい方、仕事帰りの遅い時間もどうぞ。",
  headSpaLead: "ヘッドスパだけのご利用も歓迎です。",
  headSpaLink: "ヘッドスパについて見る",
  /** 店舗情報ページに期間中だけ添える一行 */
  accessLine:
    "【年末特別営業】12/15〜12/25の平日は13:00〜23:00（土日は10:00〜19:00）、12/26〜12/31は毎日10:00〜23:00。12/17（木）と1/1〜1/3は休業",
} as const;
