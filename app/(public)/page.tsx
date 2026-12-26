import Image from "next/image";
import Link from "next/link";
import LineCtaLink from "@/components/analytics/LineCtaLink";
import CampaignBanner from "@/components/sections/CampaignBanner";
import CtaSection from "@/components/sections/CtaSection";
import FaqList from "@/components/sections/FaqList";
import YearEndHoursCard from "@/components/sections/YearEndHoursCard";
import Container from "@/components/ui/Container";
import { Label, Mark } from "@/components/ui/Emphasis";
import FadeIn from "@/components/ui/FadeIn";
import SectionHeading from "@/components/ui/SectionHeading";
import { isCampaignActive } from "@/lib/campaign";
import { getFaqs, getImages, getSettings } from "@/lib/cms";
import { CUSTOMER_VOICES } from "@/lib/customer-voices";
import { FIRST_GROOMING_COURSES } from "@/lib/first-grooming";
import { heavy } from "@/lib/heavy-font";
import { buildMetadata, JsonLd, localBusinessJsonLd } from "@/lib/seo";
import { isYearEndHoursActive } from "@/lib/yearend-hours";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildMetadata({
    title: "前橋のメンズカット・シェービング・ヘッドスパ",
    description:
      "前橋の男性専用の理容室。メンズカット・シェービング・ヘッドスパ・フェイシャルまで、美容に詳しくなくても相談できます。平日は夜23時まで。月に一度、自分を整える。",
    path: "/",
  });
}

/**
 * 2026-12-27 トップの見直し（docs/site-refresh-2026-12.html の2章）。
 * 行き先の入口を最初の画面のすぐ下に置き、料金とお客様の声を上へ。長い文章は /about へ移した。
 */

/** 最初の画面のすぐ下に置く、行き先の入口 */
const ENTRANCES = [
  { imageKey: "head_spa_hero", href: "/menu/head-spa", title: "ヘッドスパ", sub: "頭の疲れをほどく" },
  { imageKey: "owner_cutting", href: "/menu/cut", title: "カット", sub: "男性専用の理容室" },
  {
    imageKey: "shaving_hero",
    href: "/menu",
    title: "メニュー・料金",
    sub: `${FIRST_GROOMING_COURSES[0].campaignPrice}〜`,
  },
  { imageKey: "salon_interior", href: "/first-visit", title: "初めての方へ", sub: "当日の流れ" },
] as const;

const MORE_CARE = [
  { href: "/menu/facial", label: "フェイシャル" },
  { href: "/menu/shaving", label: "シェービング" },
  { href: "/menu/hair-growth", label: "育毛" },
];

const FOR_YOU = [
  { before: "眠っても、", key: "疲れが抜けない" },
  { before: "目・頭・", key: "肩が重い" },
  { before: "髪が細くなり、", key: "ボリュームが出にくい" },
  { before: "鏡の中の", key: "顔が疲れている" },
  { before: "何を選べばいいか", key: "分からない" },
];

const ABOUT_POINTS = [
  { title: "清潔感を整える", body: "カットとシェービング" },
  { title: "疲れを頭からほどく", body: "ヘッドスパ" },
  { title: "年齢サインに向き合う", body: "フェイシャル" },
];

/** 以前からトップに載せている声 */
const GIFT_VOICE = {
  key: "gift",
  title: "夫の誕生日にすすめたら、それから毎月通っています。",
  body: "男性だけの静かな空間で、とてもリラックスできました。",
};

const textLink =
  "border-b border-brown pb-0.5 text-sm text-brown transition-opacity hover:opacity-70";

export default async function TopPage() {
  const [settings, faqs, images] = await Promise.all([
    getSettings(),
    getFaqs(),
    getImages(),
  ]);

  const topFaqs = faqs.slice(0, 3);
  const big = heavy.className;
  const voices = [
    ...CUSTOMER_VOICES.filter((v) => v.key === "tokyo" || v.key === "clean"),
    GIFT_VOICE,
  ];
  // 「平日 13:00〜23:00」から終わりの時刻だけを取り出す。「平日」で始まらないとき（曜日で違うとき）は大きく出さない
  const closeHour = settings.business_hours_weekday.match(/^平日.*[〜~-]\s*(\d{1,2}):00/)?.[1];

  return (
    <>
      <JsonLd data={localBusinessJsonLd(settings)} />

      {/* 最初の画面 */}
      <section className="relative flex min-h-[78svh] items-end overflow-hidden bg-ink text-paper">
        {images.hero_top && (
          <>
            <Image
              src={images.hero_top.url}
              alt={images.hero_top.alt}
              fill
              sizes="100vw"
              priority
              className="object-cover"
            />
            {/* 下端だけに影。写真の上〜中央は鮮明なまま見せる。 */}
            <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-transparent" />
          </>
        )}
        <Container className="relative pt-24 pb-12 md:pb-20">
          <FadeIn>
            <p className="mb-4 text-xs tracking-[0.15em] text-beige md:text-sm">
              {settings.fv_eyebrow}
            </p>
            <h1
              className={`${big} mb-5 whitespace-pre-line text-[30px] leading-relaxed tracking-normal! md:text-5xl md:leading-relaxed`}
            >
              {settings.fv_copy_main}
            </h1>
            <p className="mb-5 max-w-xl whitespace-pre-line text-sm text-beige md:text-base">
              {settings.fv_copy_sub}
            </p>
            <div className="mb-8 flex flex-wrap gap-2">
              <Label>男性専用</Label>
              {closeHour && <Label>平日{closeHour}時まで</Label>}
              <Label>完全予約制</Label>
            </div>
            <LineCtaLink
              href={settings.line_url}
              ctaType="line_hero"
              section="hero"
              className="inline-block rounded-sm bg-paper px-10 py-4 text-base font-bold tracking-wider text-ink transition-opacity hover:opacity-85"
            >
              {settings.cta_primary_label}
            </LineCtaLink>
            <p className="mt-4 text-xs text-beige">{settings.cta_sub_label}</p>
          </FadeIn>
        </Container>
      </section>

      {/* 行き先の入口 */}
      <section className="bg-paper-dark py-10 md:py-16">
        <Container>
          <h2 className="mb-5 text-center font-sans-jp! text-lg font-bold! tracking-normal! text-ink">
            知りたいことから、どうぞ
          </h2>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-5">
            {ENTRANCES.map((e) => {
              const image = images[e.imageKey];
              return (
                <Link
                  key={e.href}
                  href={e.href}
                  className="group block overflow-hidden rounded-md border border-beige bg-white transition-colors hover:border-accent"
                >
                  {image && (
                    <div className="relative aspect-[16/9] overflow-hidden">
                      <Image
                        src={image.url}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 25vw, 50vw"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-1 px-3 py-3">
                    <div>
                      <p className="text-[15px] font-bold leading-snug text-ink">{e.title}</p>
                      <p className="mt-0.5 text-xs leading-snug text-charcoal-light">{e.sub}</p>
                    </div>
                    <span aria-hidden="true" className="text-xl leading-none text-accent">
                      ›
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
          <p className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2">
            {MORE_CARE.map((c) => (
              <Link key={c.href} href={c.href} className={textLink}>
                {c.label}
              </Link>
            ))}
          </p>

          {/* 営業時間。「夜遅くまでやっている床屋」で探して来る方へ */}
          <div className="mt-10 border-t border-beige pt-8 text-center">
            <p className="text-sm text-charcoal-light">仕事が終わってからでも、間に合います。</p>
            {closeHour ? (
              <p className="mt-1 text-lg font-bold text-ink">
                平日は
                <span className={`${big} mx-1.5 text-6xl leading-tight text-accent`}>
                  {closeHour}
                </span>
                時まで
              </p>
            ) : null}
            <p className="mt-1 text-sm text-charcoal-light">
              {settings.business_hours_weekday}
              <br />
              {settings.business_hours_weekend}
            </p>
            <p className="mt-3">
              <Link href="/access" className={textLink}>
                場所・営業時間を見る
              </Link>
            </p>
          </div>
        </Container>
      </section>

      {/* 年末年始の営業のお知らせ（期間を過ぎると自動で消える） */}
      {isYearEndHoursActive() && <YearEndHoursCard />}

      {/* 共感 */}
      <section className="py-14 md:py-24">
        <Container>
          <SectionHeading en="For You">
            「まだ大丈夫」と、
            <br />
            後回しにしていませんか？
          </SectionHeading>
          <FadeIn>
            <ul className="mx-auto max-w-xl">
              {FOR_YOU.map((w) => (
                <li key={w.key} className="flex gap-3.5 border-b border-beige py-4">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-5 w-5 shrink-0 rounded border-2 border-accent"
                  />
                  <span>
                    {w.before}
                    <span className="inline-block">
                      <Mark>{w.key}</Mark>
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-9 text-center text-xl font-bold leading-relaxed text-ink">
              ひとつでも当てはまったら、
              <br />
              今が始めどきです。
            </p>
            <p className="mt-4 text-center text-sm leading-loose text-charcoal-light">
              美容の知識も、特別な準備もいりません。
              <br />
              疲れも、髪や肌の悩みも、
              <br className="sm:hidden" />
              そのままお聞かせください。
            </p>
            <div className="mx-auto mt-7 max-w-sm">
              <Link
                href="/lp/head-spa"
                className="block rounded-md border-2 border-accent bg-white py-3.5 text-center font-bold text-accent transition-opacity hover:opacity-70"
              >
                疲れが抜けない方へ ›
              </Link>
            </div>
          </FadeIn>
        </Container>
      </section>

      {isCampaignActive() && (
        <CampaignBanner settings={settings} image={images.campaign_facial} />
      )}

      {/* 初回3コース（料金） */}
      <section className="bg-paper-dark py-14 md:py-24">
        <Container>
          <SectionHeading en="First Grooming">
            初めてのumbrellaを、
            <br />
            3つの整え方から。
          </SectionHeading>
          <FadeIn>
            <div className="mx-auto grid max-w-xl gap-4 lg:max-w-none lg:grid-cols-3">
              {FIRST_GROOMING_COURSES.map((c) => (
                <div
                  key={c.key}
                  className={`relative rounded-md bg-white p-5 ${
                    c.recommended ? "border-2 border-accent" : "border border-beige"
                  }`}
                >
                  {c.recommended && (
                    <span className="absolute -top-3.5 left-4">
                      <Label>迷ったら、これ</Label>
                    </span>
                  )}
                  <h3 className="font-sans-jp! text-xl font-bold! tracking-normal! text-ink">
                    {c.nameJa}
                  </h3>
                  <p className="text-xs tracking-wider text-brown">
                    {c.nameEn}・{c.duration}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-charcoal">{c.content}</p>
                  <p className="mt-3 border-t border-beige pt-3 text-xs text-charcoal-light">
                    通常価格 <span className="line-through">{c.originalPrice}</span>　キャンペーン価格
                  </p>
                  <p className={`${big} text-[34px] leading-tight text-accent`}>
                    {c.campaignPrice}
                    <span className="ml-1 font-sans-jp text-xs font-normal text-charcoal-light">
                      （税込）
                    </span>
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-8 text-center">
              <Label>カットなしもOK</Label>
              <p className="mt-3 text-sm leading-loose text-charcoal-light">
                ヘッドスパだけ、フェイシャルだけの
                <br className="sm:hidden" />
                ご来店も、歓迎しています。
              </p>
              <LineCtaLink
                href={settings.line_url}
                ctaType="line_inline"
                section="top_courses"
                className="mt-6 inline-block w-full max-w-sm rounded-md bg-line-green py-4 text-lg font-bold text-white transition-opacity hover:opacity-85"
              >
                {settings.cta_primary_label}
              </LineCtaLink>
              <p className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-3">
                <Link href="/menu" className={textLink}>
                  すべての料金を見る
                </Link>
                <Link href="/menu/first-grooming#flow" className={textLink}>
                  当日の流れを見る
                </Link>
              </p>
            </div>
          </FadeIn>
        </Container>
      </section>

      {/* お客様の声 */}
      <section className="bg-charcoal py-14 text-paper md:py-24">
        <Container>
          <SectionHeading en="Voice" tone="light">
            お客様の声
          </SectionHeading>
          <FadeIn>
            <div className="grid gap-4 md:grid-cols-3 md:gap-6">
              {voices.map((v) => (
                <figure key={v.key} className="rounded-md bg-ink p-6">
                  <blockquote>
                    <p className="text-[17px] font-bold leading-relaxed text-marker">
                      「{v.title}」
                    </p>
                    <p className="mt-3 text-sm leading-loose text-beige">{v.body}</p>
                  </blockquote>
                </figure>
              ))}
            </div>
            <p className="mt-5 text-center text-xs text-greige">
              ※個人の感想です。
              <br className="sm:hidden" />
              うかがったお話を短くまとめています。
            </p>
          </FadeIn>
        </Container>
      </section>

      {/* umbrellaとは */}
      <section className="py-14 md:py-24">
        <Container>
          <SectionHeading en="About">
            疲れも、髪も、肌も。
            <br />
            ひとつの場所で。
          </SectionHeading>
          <FadeIn>
            <ol className="mx-auto max-w-xl">
              {ABOUT_POINTS.map((p, i) => (
                <li key={p.title} className="flex items-center gap-5 border-b border-beige py-4">
                  <span className={`${big} w-8 text-center text-4xl leading-none text-accent`}>
                    {i + 1}
                  </span>
                  <span>
                    <span className="block text-lg font-bold leading-snug text-ink">{p.title}</span>
                    <span className="text-sm text-charcoal-light">{p.body}</span>
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-8 text-center text-lg text-ink">
              <Mark>全部を受ける必要はありません。</Mark>
            </p>
            <p className="mt-3 text-center text-sm leading-loose text-charcoal-light">
              今の疲れや変化を聞いて、
              <br className="sm:hidden" />
              必要なケアだけをご提案します。
            </p>
            <p className="mt-6 text-center">
              <Link href="/about#concept" className={textLink}>
                umbrellaの考え方をもっと読む
              </Link>
            </p>
          </FadeIn>
        </Container>
      </section>

      {/* 井上さん */}
      <section className="bg-paper-dark py-14 md:py-24">
        <Container>
          <div className="mx-auto grid max-w-3xl items-center gap-7 md:grid-cols-2 md:gap-10">
            {images.owner_portrait && (
              <FadeIn>
                <Image
                  src={images.owner_portrait.url}
                  alt={images.owner_portrait.alt}
                  width={560}
                  height={700}
                  className="aspect-[5/4] w-full rounded-md object-cover object-top md:aspect-[4/5]"
                />
              </FadeIn>
            )}
            <FadeIn>
              <p className="mb-2 text-xs tracking-[0.3em] text-brown">OWNER</p>
              <h2 className="mb-4 text-2xl text-ink">
                いくつになっても、
                <br />
                かっこよくいたい。
              </h2>
              <p className="font-bold text-ink">
                井上 孝志　理容師歴
                <span className={`${big} mx-1 text-4xl leading-tight text-accent`}>28</span>年
              </p>
              <p className="mt-3 text-sm leading-loose text-charcoal-light">
                「最近、少し疲れて見える」
                <br />
                「髪や肌が変わってきた気がする」
              </p>
              <p className="mt-2">
                <Mark>そのくらいの相談から、どうぞ。</Mark>
              </p>
              <p className="mt-5">
                <Link href="/about" className={textLink}>
                  井上について詳しく見る
                </Link>
              </p>
            </FadeIn>
          </div>
        </Container>
      </section>

      {/* よくある質問 */}
      <section className="py-14 md:py-24">
        <Container>
          <SectionHeading en="Q&A">初めてでも、大丈夫です。</SectionHeading>
          <FadeIn>
            <div className="mx-auto max-w-3xl">
              <FaqList faqs={topFaqs} />
              <p className="mt-8 text-center">
                <Link href="/faq" className={textLink}>
                  よくある質問をすべて見る
                </Link>
              </p>
            </div>
          </FadeIn>
        </Container>
      </section>

      <CtaSection
        settings={settings}
        heading="月に一度、自分を整える。"
        body={
          "まずは、相談だけでも。\n何を選べばいいか分からなくても大丈夫です。\nご希望やお悩みをLINEでお送りください。"
        }
        section="top_bottom"
      />
    </>
  );
}
