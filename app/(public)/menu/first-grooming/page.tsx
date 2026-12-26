import Image from "next/image";
import Link from "next/link";
import CampaignPriceCard from "@/components/sections/CampaignPriceCard";
import CtaSection from "@/components/sections/CtaSection";
import GroomingFlow from "@/components/sections/GroomingFlow";
import PageHero from "@/components/sections/PageHero";
import Container from "@/components/ui/Container";
import FadeIn from "@/components/ui/FadeIn";
import SectionHeading from "@/components/ui/SectionHeading";
import { getImages, getSettings } from "@/lib/cms";
import {
  FIRST_GROOMING_COURSES,
  FIRST_GROOMING_NOTE,
} from "@/lib/first-grooming";
import { buildMetadata } from "@/lib/seo";
import LineCtaLink from "@/components/analytics/LineCtaLink";
import { Label, Mark } from "@/components/ui/Emphasis";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildMetadata({
    title: "初回グルーミングコース",
    description:
      "カット・シェービング・ヘッドスパがひとつになった、初めての方のためのグルーミングコース。カウンセリングとマイクロスコープでの頭皮診断込み。前橋の男性専用サロン。",
    path: "/menu/first-grooming",
  });
}

export default async function FirstGroomingPage() {
  const [settings, images] = await Promise.all([getSettings(), getImages()]);

  return (
    <>
      <PageHero
        en="First Grooming"
        title="初回グルーミングコース"
        lead={
          "初めての方のための、じっくり向き合うグルーミング体験。\nカウンセリングとマイクロスコープでの頭皮診断から始まり、カット・シェービング・ヘッドスパまで、一度に整えます。"
        }
        imageUrl={images.first_visit_hero?.url}
        imageAlt={images.first_visit_hero?.alt}
      />

      <section className="py-16 md:py-24">
        <Container>
          <SectionHeading en="First Grooming">
            初めてのumbrellaを、
            <br />
            3つの整え方から。
          </SectionHeading>
          <FadeIn>
            <div className="grid gap-6 md:grid-cols-3">
              {FIRST_GROOMING_COURSES.map(({ key, ...course }) => (
                <CampaignPriceCard key={key} {...course} />
              ))}
            </div>
            <p className="mx-auto mt-8 max-w-2xl whitespace-pre-line text-center text-sm leading-loose text-charcoal-light">
              {FIRST_GROOMING_NOTE}
            </p>
            <div className="mx-auto mt-10 max-w-2xl rounded-md border border-beige bg-white px-5 py-6 text-center">
              <Label>カットなしもOK</Label>
              <p className="mt-3 text-ink">
                <Mark>ヘッドスパだけの予約も、歓迎です。</Mark>
              </p>
              <p className="mt-2 text-sm leading-loose text-charcoal-light">
                「ヘッドスパだけで予約するのは申し訳ない」と、
                <br className="hidden sm:inline" />
                気を遣う必要はありません。フェイシャルだけのご来店もどうぞ。
              </p>
              <div className="mx-auto mt-5 max-w-sm">
                <LineCtaLink
                  href={settings.line_url}
                  ctaType="line_inline"
                  section="first_grooming_courses"
                  menu="first_grooming"
                  className="block w-full rounded-md bg-line-green py-4 text-center text-lg font-bold text-white transition-opacity hover:opacity-85"
                >
                  {settings.cta_primary_label}
                </LineCtaLink>
              </div>
            </div>
          </FadeIn>
        </Container>
      </section>

      <section id="flow" className="scroll-mt-20 bg-paper-dark py-16 md:py-24">
        <Container>
          <SectionHeading en="Flow">
            1回の来店で、
            <br />
            ここまで整える。
          </SectionHeading>
          <FadeIn>
            <div className="mx-auto max-w-xl">
              <p className="-mt-4 mb-8 text-center text-sm leading-loose text-charcoal-light">
                カット＋シェービング＋ヘッドスパ
                <br />
                「月」「浄」どちらも、この流れです。
              </p>
              {images.owner_cutting && (
                <div className="relative mb-10 aspect-[4/3] overflow-hidden rounded-sm">
                  <Image
                    src={images.owner_cutting.url}
                    alt={images.owner_cutting.alt}
                    fill
                    sizes="(min-width: 768px) 576px, 100vw"
                    className="object-cover object-[center_25%]"
                  />
                </div>
              )}
              <GroomingFlow />
              <div className="mt-10 rounded-sm bg-charcoal px-5 py-8 text-center text-paper">
                <p className="font-serif-jp text-lg leading-loose">
                  最初のカウンセリングから、
                  <br />
                  帰る前のご説明まで。
                </p>
                <p className="mt-2 text-sm text-beige">
                  初めての方は、
                  <br />
                  カウンセリングの時間を長めにとります。
                </p>
              </div>
            </div>
            <p className="mt-8 text-center text-xs text-charcoal-light">
              詳しくは
              <Link href="/first-visit" className="mx-1 border-b border-greige">
                初めての方へ
              </Link>
              をご覧ください。
            </p>
          </FadeIn>
        </Container>
      </section>

      <CtaSection
        settings={settings}
        heading="どのコースにするか、迷ったら。"
        body="LINEで「初めてです」とお送りください。ご希望を伺って、いちばん合うコースをご提案します。"
        section="first_grooming_bottom"
        menu="first_grooming"
      />
    </>
  );
}
