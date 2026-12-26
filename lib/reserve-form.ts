// LINEの予約相談の入力画面（/line/reserve）の決まりごと。ここだけを情報源にする。
// 2026-12-24 井上さん確認:
//   - メニューは カット／シェービング／ヘッドスパ35分・50分／フェイシャル／ハーブピーリング
//     （2026-12-27 井上さん確認: サイトの表記に合わせて「月」35分・「浄」50分と出す）
//   - 受付の時間帯は 平日13時〜23時、土・日・祝は10時〜19時
//   - 時間外は、2か月以内にご来店があり3回以上ご来店の方だけ相談できる
// 自動の返事（scripts/line/reserve-bot/Code.gs）と、先頭の言葉・営業時間をそろえること。

/** メンズ店の公式LINEのID（友だち追加URL https://lin.ee/onpNJPV の行き先） */
export const LINE_OA_ID = "@222ahnbj";

/** まとめの1通の先頭につける言葉（自動の返事がこれを目印にする） */
export const RESERVE_HEAD = "【予約のご相談】";
export const AFTER_HOURS_HEAD = "【時間外のご相談】";

export const RESERVE_MENUS = [
  "カット",
  "シェービング",
  "ヘッドスパ「月」35分",
  "ヘッドスパ「浄」50分",
  "フェイシャル",
  "ハーブピーリング",
] as const;

/** 予約以外の相談（メニューが決まっていない方もここから） */
export const CONSULT_HEAD = "【ご相談】";
export const CONSULT_TEXT = `${CONSULT_HEAD}\n`;
export const AFTER_HOURS_TEXT = `${AFTER_HOURS_HEAD}\nご希望の日にち・時間：\nお名前：`;

/** どちらか片方だけ選べる組（ヘッドスパは35分か50分） */
export const EXCLUSIVE_MENUS: readonly string[] = ["ヘッドスパ「月」35分", "ヘッドスパ「浄」50分"];

export type Band = { label: string; hours: string };

const MORNING: Band = { label: "午前", hours: "10〜13時" };
const AFTERNOON: Band = { label: "午後", hours: "13〜16時" };
const EVENING: Band = { label: "夕方", hours: "16〜19時" };
const NIGHT: Band = { label: "夜", hours: "19〜23時" };

const WEEKDAY_BANDS = [AFTERNOON, EVENING, NIGHT]; // 13〜23時
const HOLIDAY_BANDS = [MORNING, AFTERNOON, EVENING]; // 10〜19時
const LONG_BANDS = [MORNING, AFTERNOON, EVENING, NIGHT]; // 10〜23時（年末）
const NYE_BANDS = [MORNING, AFTERNOON, { label: "夕方", hours: "16〜20時" }]; // 12/31

/** 祝日（振替休日を含む）。年が変わる前に翌年分を足す。 */
const HOLIDAYS = new Set([
  "2027-01-01", "2027-01-11", "2027-02-11", "2027-02-23", "2027-03-22",
  "2027-04-29", "2027-05-03", "2027-05-04", "2027-05-05", "2027-07-19",
  "2027-08-11", "2027-09-20", "2027-09-23", "2027-10-11", "2027-11-03",
  "2027-11-23",
]);

/** いつもと違う日（lib/yearend-hours.ts と同じ内容にする） */
const SPECIAL_DAYS: Record<string, Band[]> = {
  "2026-12-28": LONG_BANDS,
  "2026-12-29": LONG_BANDS,
  "2026-12-30": LONG_BANDS,
  "2026-12-31": NYE_BANDS,
  "2026-12-26": LONG_BANDS,
  "2026-12-27": LONG_BANDS,
  "2027-01-01": HOLIDAY_BANDS,
  "2027-01-02": HOLIDAY_BANDS,
  "2027-01-03": HOLIDAY_BANDS,
};

const WD = ["日", "月", "火", "水", "木", "金", "土"];

function iso(d: Date) {
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export type ReserveDay = { key: string; label: string; holiday: boolean; bands: Band[] };

/** 明日から2週間の日にちと、その日に選べる時間帯 */
export function reserveDays(now: Date, count = 14): ReserveDay[] {
  const out: ReserveDay[] = [];
  for (let i = 1; i <= count; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const key = iso(d);
    const dow = d.getDay();
    const holiday = dow === 0 || dow === 6 || HOLIDAYS.has(key);
    out.push({
      key,
      label: `${d.getMonth() + 1}/${d.getDate()}(${WD[dow]})`,
      holiday,
      bands: SPECIAL_DAYS[key] ?? (holiday ? HOLIDAY_BANDS : WEEKDAY_BANDS),
    });
  }
  return out;
}

export function bandText(b: Band) {
  return `${b.label}（${b.hours}）`;
}

/** トーク画面に、文字を入れた状態で開くURL（お客様が送信を押すと届く） */
export function lineTalkUrl(text: string) {
  return `https://line.me/R/oaMessage/${encodeURIComponent(LINE_OA_ID)}/?${encodeURIComponent(text)}`;
}
