/**
 * 「平日 13:00〜23:00」から終わりの時刻（23）だけを取り出す。大きい数字で見せるとき用。
 * 「平日」で始まらないとき（曜日で違うとき）は undefined。呼び出し側で大きく出さない。
 */
export function weekdayCloseHour(businessHoursWeekday: string): string | undefined {
  return businessHoursWeekday.match(/^平日.*[〜~-]\s*(\d{1,2}):00/)?.[1];
}
