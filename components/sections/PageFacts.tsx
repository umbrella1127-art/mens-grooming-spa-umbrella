import LineCtaLink from "@/components/analytics/LineCtaLink";
import Container from "@/components/ui/Container";
import { Mark } from "@/components/ui/Emphasis";
import { heavy } from "@/lib/heavy-font";
import type { Settings } from "@/lib/types";

export interface Fact {
  /** 大きく見せる数字や短い言葉。金額は PriceLabel を渡す */
  value: React.ReactNode;
  unit?: string;
  label: string;
}

/** 大きい数字の見た目。PriceLabel の amountClassName にも使う */
export const factNumberClass = `${heavy.className} text-[28px] leading-tight text-accent`;

/** ページの最初に置く「まず、これだけ。」。読まなくても条件が分かるようにする。 */
export default function PageFacts({
  items,
  message,
  note,
  settings,
  section,
  menu,
}: {
  items: Fact[];
  /** 一番伝えたい一言（マーカーつき） */
  message?: string;
  note?: string;
  settings: Settings;
  /** LINEボタンの計測名 */
  section: string;
  menu?: string;
}) {
  return (
    <section className="bg-paper-dark py-10 md:py-16">
      <Container>
        <h2 className="mb-5 text-center font-sans-jp! text-lg font-bold! tracking-normal! text-ink">
          まず、これだけ。
        </h2>
        <ul
          className={`mx-auto grid max-w-3xl grid-cols-2 gap-3 ${
            items.length === 3 ? "md:grid-cols-3" : "md:grid-cols-4"
          }`}
        >
          {items.map((f, i) => (
            <li
              key={f.label}
              className={`flex flex-col items-center justify-center rounded-md border border-beige bg-white px-2 py-4 text-center ${
                items.length === 3 && i === 2 ? "col-span-2 md:col-span-1" : ""
              }`}
            >
              <span className="font-bold text-ink">
                {typeof f.value === "string" ? (
                  <span className={factNumberClass}>{f.value}</span>
                ) : (
                  f.value
                )}
                {f.unit && <span className="ml-0.5">{f.unit}</span>}
              </span>
              <span className="text-xs font-bold leading-snug text-ink">{f.label}</span>
            </li>
          ))}
        </ul>
        {note && <p className="mt-2 text-center text-xs text-charcoal-light">{note}</p>}
        {message && (
          <p className="mx-auto mt-6 max-w-xl whitespace-pre-line text-center text-ink">
            <Mark>{message}</Mark>
          </p>
        )}
        <div className="mx-auto mt-5 max-w-sm">
          <LineCtaLink
            href={settings.line_url}
            ctaType="line_inline"
            section={section}
            menu={menu}
            className="block w-full rounded-md bg-line-green py-4 text-center text-lg font-bold text-white transition-opacity hover:opacity-85"
          >
            {settings.cta_primary_label}
          </LineCtaLink>
        </div>
        <p className="mt-3 text-center text-xs text-charcoal-light">{settings.cta_sub_label}</p>
      </Container>
    </section>
  );
}
