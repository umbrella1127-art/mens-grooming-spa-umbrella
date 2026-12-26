import CtaSection from "@/components/sections/CtaSection";
import PageHero from "@/components/sections/PageHero";
import Container from "@/components/ui/Container";
import FadeIn from "@/components/ui/FadeIn";
import SectionHeading from "@/components/ui/SectionHeading";
import { getSettings } from "@/lib/cms";
import { buildMetadata } from "@/lib/seo";
import LineSteps from "@/components/lp/LineSteps";
import { Mark } from "@/components/ui/Emphasis";
import { heavy } from "@/lib/heavy-font";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildMetadata({
    title: "ご予約について",
    description:
      "ご予約・ご相談は公式LINEから。希望メニューと日時の候補をお送りいただければ、空き状況を確認してご連絡します。完全予約制の男性専用サロン。",
    path: "/reserve",
  });
}

const NOTES = [
  {
    title: "完全予約制です",
    body: "一人ひとりの時間をしっかり確保するため、予約枠を限定しています。",
  },
  {
    title: "メニューが決まっていなくても大丈夫です",
    body: "「どれを選べばいいか分からない」とお送りください。",
  },
  { title: "日程変更・キャンセルもLINEで", body: "変更があるときは、LINEからご連絡ください。" },
  { title: "当日は手ぶらでどうぞ", body: "無料駐車場19台をご利用いただけます。" },
];

export default async function ReservePage() {
  const settings = await getSettings();

  return (
    <>
      <PageHero
        en="Reservation"
        title="ご予約について"
        lead={
          "ご予約・ご相談は、公式LINEにまとめています。\n電話は不要です。空き時間に、ゆっくり送ってください。"
        }
      />

      <section className="py-14 md:py-24">
        <Container>
          <h2 className="mb-8 text-center text-2xl text-ink md:text-3xl">
            予約は、LINEで
            <span className={`${heavy.className} mx-1 text-5xl text-accent`}>1</span>分。
          </h2>
          <div className="mx-auto max-w-[520px]">
            <LineSteps settings={settings} section="reserve_flow" menu="reserve" />
            <p className="mt-7 text-center text-sm text-charcoal-light">
              <Mark>お店からの返事で、予約確定です。</Mark>
              <br />
              {settings.cta_sub_label}
            </p>
          </div>
        </Container>
      </section>

      <section className="bg-paper-dark py-16 md:py-24">
        <Container>
          <SectionHeading en="Note">ご予約にあたって</SectionHeading>
          <FadeIn>
            <ul className="mx-auto max-w-2xl">
              {NOTES.map((n) => (
                <li key={n.title} className="border-b border-beige py-4">
                  <p className="font-bold text-ink">{n.title}</p>
                  <p className="text-sm leading-loose text-charcoal-light">{n.body}</p>
                </li>
              ))}
            </ul>
          </FadeIn>
        </Container>
      </section>

      <CtaSection settings={settings} section="reserve_bottom" />
    </>
  );
}
