import Link from "next/link";
import LineCtaLink from "@/components/analytics/LineCtaLink";
import Container from "@/components/ui/Container";
import FadeIn from "@/components/ui/FadeIn";
import type { Settings } from "@/lib/types";
import { isYearEndHoursActive } from "@/lib/yearend-hours";

/**
 * 「平日は夜まで営業」を本文で伝える帯。
 * 2026-12-24 井上さん: HPからの新規が「夜遅くまでやっている床屋」で探して来店。
 * 営業時間はアクセスとフッターにしか無かったので、トップ・ヘッドスパ・カットにも出す。
 * 時間は必ず settings から出す（ここに数字を書かない）。
 */
export default function LateHoursNote({
  settings,
  lead,
  className = "",
}: {
  settings: Settings;
  /** ページごとの一言（省略時は共通の文） */
  lead?: string;
  className?: string;
}) {
  return (
    <section className={`py-12 md:py-16 ${className}`}>
      <Container>
        <FadeIn>
          <div className="mx-auto max-w-2xl rounded-sm border border-brown/30 bg-paper px-6 py-8 text-center md:px-10">
            <p className="mb-2 text-[11px] tracking-[0.25em] text-brown">HOURS</p>
            <h2 className="mb-5 font-serif-jp text-xl text-ink md:text-2xl">
              仕事が終わってからでも、
              <br className="sm:hidden" />
              間に合います。
            </h2>
            <p className="mb-2 text-sm text-brown">
              ご好評いただき、営業時間を拡大しました。
            </p>
            <p className="font-serif-jp text-lg text-ink md:text-xl">
              {settings.business_hours_weekday}
            </p>
            <p className="mt-1 text-sm text-charcoal-light">
              {settings.business_hours_weekend}
            </p>
            <p className="mt-2 text-xs text-greige">
              完全予約制・{settings.closed_days}
            </p>
            <p className="mt-5 text-sm leading-loose text-charcoal-light">
              {lead ??
                "平日は夜まで営業しています。仕事帰りに、そのままお越しください。"}
            </p>
            <p className="mt-2 text-sm leading-loose text-charcoal-light">
              {settings.access_note}
            </p>
            {isYearEndHoursActive() && (
              <p className="mt-3 text-xs text-brown">
                ※年末年始は営業時間が変わります。
              </p>
            )}
            {/* 2026-12-26: 帯を読んだその場でLINEへ進めるようにする（ヘッドスパのページは訪問10件でLINE0件だった） */}
            <div className="mt-6">
              <LineCtaLink
                href={settings.line_url}
                ctaType="line_inline"
                section="late_hours"
                className="inline-block rounded-sm bg-charcoal px-10 py-4 text-sm tracking-wider text-paper transition-opacity hover:opacity-85"
              >
                {settings.cta_primary_label}
              </LineCtaLink>
              <p className="mt-3 text-xs text-greige">{settings.cta_sub_label}</p>
            </div>
            <div className="mt-5">
              <Link
                href="/access"
                className="border-b border-brown pb-0.5 text-sm text-brown transition-opacity hover:opacity-70"
              >
                場所・営業時間を見る
              </Link>
            </div>
          </div>
        </FadeIn>
      </Container>
    </section>
  );
}
