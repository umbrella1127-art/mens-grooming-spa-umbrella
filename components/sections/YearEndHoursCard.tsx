import Link from "next/link";
import Container from "@/components/ui/Container";
import { YEAREND_HOURS } from "@/lib/yearend-hours";

/** トップの写真のすぐ下に重ねる年末年始の営業のお知らせ。表示可否は呼び出し側で isYearEndHoursActive() を見る。 */
export default function YearEndHoursCard() {
  const y = YEAREND_HOURS;
  return (
    <section id="year-end-hours" className="relative z-10">
      <Container>
        <div className="mx-auto -mt-10 max-w-2xl border-t-4 border-brown bg-paper px-6 py-6 shadow-lg md:-mt-14 md:px-10 md:py-8">
          <p className="mb-1 text-[11px] tracking-[0.25em] text-brown">{y.en}</p>
          <h2 className="mb-2 whitespace-pre-line font-serif-jp text-xl text-ink md:text-2xl">
            {y.heading}
          </h2>
          <p className="mb-4 text-xs text-brown">{y.periodNote}</p>
          <dl className="mb-4 space-y-2 border-y border-beige py-4">
            {y.rows.map((row) => (
              <div key={row.label + row.sub} className="flex items-baseline gap-3">
                <dt className="w-24 shrink-0 text-xs text-charcoal-light">{row.label}</dt>
                <dt className="w-8 shrink-0 text-xs text-charcoal-light">{row.sub}</dt>
                <dd
                  className={
                    row.strong
                      ? "font-serif-jp text-xl text-ink md:text-2xl"
                      : "text-sm text-charcoal-light"
                  }
                >
                  {row.hours}
                </dd>
              </div>
            ))}
            <div className="pt-1 text-xs text-greige">
              <dd>{y.newYear}</dd>
            </div>
          </dl>
          <p className="text-sm leading-loose text-charcoal-light">{y.body}</p>
          <p className="text-sm leading-loose text-charcoal-light">
            {y.headSpaLead}
            <br />
            <Link
              href="/menu/head-spa"
              className="mt-1 inline-block border-b border-brown pb-0.5 text-brown transition-opacity hover:opacity-70"
            >
              {y.headSpaLink}
            </Link>
          </p>
        </div>
      </Container>
    </section>
  );
}
