import Image from "next/image";
import CtaSection from "@/components/sections/CtaSection";
import PageHero from "@/components/sections/PageHero";
import Container from "@/components/ui/Container";
import FadeIn from "@/components/ui/FadeIn";
import SectionHeading from "@/components/ui/SectionHeading";
import { getImages, getSettings } from "@/lib/cms";
import { buildMetadata, JsonLd, localBusinessJsonLd } from "@/lib/seo";
import { isYearEndHoursActive, YEAREND_HOURS } from "@/lib/yearend-hours";
import PageFacts from "@/components/sections/PageFacts";
import { weekdayCloseHour } from "@/lib/business-hours";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildMetadata({
    title: "アクセス・営業時間",
    description:
      "群馬県前橋市小相木町388-1。無料駐車場19台完備で、高崎・伊勢崎方面からもお車でお越しいただけます。平日13:00〜23:00、土日祝10:00〜19:00（不定休）。完全予約制の男性専用サロン。",
    path: "/access",
  });
}

export default async function AccessPage() {
  const [settings, images] = await Promise.all([getSettings(), getImages()]);
  const closeHour = weekdayCloseHour(settings.business_hours_weekday);

  return (
    <>
      <JsonLd data={localBusinessJsonLd(settings)} />
      <PageHero
        en="Access"
        title="アクセス・営業時間"
        lead={`${settings.address}\n${settings.parking}`}
        imageUrl={images.access_entrance?.url}
        imageAlt={images.access_entrance?.alt}
      />

      <PageFacts
        settings={settings}
        section="access_top"
        items={[
          ...(closeHour ? [{ value: closeHour, unit: "時まで", label: "平日は夜も" }] : []),
          { value: "19", unit: "台", label: "無料駐車場" },
          { value: "予約制", label: "空きはLINEで確認" },
        ]}
        note={`${settings.business_hours_weekday}／${settings.business_hours_weekend}（${settings.closed_days}）`}
      />

      <section className="py-16 md:py-24">
        <Container>
          <div className="grid gap-10 md:grid-cols-2">
            <FadeIn>
              <SectionHeading en="Information" align="left">
                店舗情報
              </SectionHeading>
              <dl className="space-y-5 text-base">
                <div>
                  <dt className="mb-1 text-sm font-bold text-accent">店名</dt>
                  <dd className="text-charcoal">{settings.shop_name}</dd>
                </div>
                <div>
                  <dt className="mb-1 text-sm font-bold text-accent">住所</dt>
                  <dd className="text-charcoal">{settings.address}</dd>
                </div>
                <div>
                  <dt className="mb-1 text-sm font-bold text-accent">
                    営業時間
                  </dt>
                  <dd className="text-charcoal">
                    {isYearEndHoursActive() && (
                      <span className="mb-2 block text-brown">
                        {YEAREND_HOURS.accessLine}
                      </span>
                    )}
                    <span className="mb-1 block text-brown">
                      ご好評いただき、営業時間を拡大しました。
                    </span>
                    {settings.business_hours_weekday}
                    <br />
                    {settings.business_hours_weekend}
                    <br />
                    <span className="mt-3 block">※完全予約制</span>
                    <span className="block">※不定休</span>
                  </dd>
                </div>
                <div>
                  <dt className="mb-1 text-sm font-bold text-accent">
                    駐車場
                  </dt>
                  <dd className="text-charcoal">{settings.parking}</dd>
                </div>
              </dl>
              <p className="mt-6 text-xs leading-loose text-charcoal-light">
                {settings.hours_note}
              </p>
              <p className="mt-2 text-sm leading-loose text-charcoal">
                {settings.access_note}
              </p>
            </FadeIn>
            <FadeIn delay={150}>
              {images.access_entrance ? (
                <div className="relative aspect-[4/3] overflow-hidden rounded-sm md:h-full md:aspect-auto">
                  <Image
                    src={images.access_entrance.url}
                    alt={images.access_entrance.alt}
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
              ) : null}
              <p className="mt-3 text-center text-xs text-charcoal-light">
                この看板が目印です。
              </p>
            </FadeIn>
          </div>
        </Container>
      </section>

      <section className="pb-16 md:pb-24">
        <Container>
          <FadeIn>
            <div className="h-80 overflow-hidden rounded-sm">
              <iframe
                title="MEN'S GROOMING SPA umbrella の地図"
                src={`https://www.google.com/maps?q=${encodeURIComponent(settings.address + " umbrella")}&output=embed`}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <p className="mt-6 text-center">
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address + " umbrella")}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block w-full max-w-sm rounded-md border-2 border-accent bg-white py-3.5 text-center font-bold text-accent transition-opacity hover:opacity-70"
              >
                地図アプリで開く ›
              </a>
            </p>
          </FadeIn>
        </Container>
      </section>

      <CtaSection settings={settings} section="access_bottom" />
    </>
  );
}
