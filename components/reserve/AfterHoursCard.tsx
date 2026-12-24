import LineCtaLink from "@/components/analytics/LineCtaLink";
import { AFTER_HOURS_TEXT, lineTalkUrl } from "@/lib/reserve-form";

/** 営業時間外の相談の案内（条件の文言はここだけに書く。2026-12-24 井上さん確認） */
export default function AfterHoursCard({ className = "" }: { className?: string }) {
  return (
    <div className={`rounded-2xl border border-beige bg-white p-4 ${className}`}>
      <h2 className="font-sans text-[17px] font-bold text-ink">営業時間外をご希望の方へ</h2>
      <p className="mt-2 text-[14px] leading-loose">
        直近2か月以内にご来店があり、これまでに3回以上ご来店いただいている方に限り、
        営業時間外のご相談もお受けしています。
      </p>
      <p className="mt-1 text-[13px] leading-loose text-charcoal-light">
        営業時間は、平日13時〜23時、土・日・祝10時〜19時です。ご希望に添えない日もあります。
      </p>
      <LineCtaLink
        href={lineTalkUrl(AFTER_HOURS_TEXT)}
        ctaType="line_reserve_form"
        section="reserve_form_after_hours"
        newTab={false}
        className="mt-3 block w-full rounded-full border-2 border-ink bg-white py-3 text-center text-[15px] font-bold text-ink"
      >
        時間外の相談をする
      </LineCtaLink>
      <p className="mt-2 text-[13px] leading-loose">
        押すとトーク画面に戻ります。ご希望の日にち・時間とお名前を入れて、送信してください。
      </p>
    </div>
  );
}
