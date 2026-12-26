import {
  ClipboardCheck,
  Hand,
  HeartPulse,
  MessageCircle,
  Microscope,
  Moon,
  TrendingUp,
  Waves,
} from "lucide-react";
import Link from "next/link";
import LineCtaLink from "@/components/analytics/LineCtaLink";
import LineSteps from "@/components/lp/LineSteps";
import CertificateBadge from "@/components/sections/CertificateBadge";
import CtaSection from "@/components/sections/CtaSection";
import EvidenceChart from "@/components/sections/EvidenceChart";
import FaqList from "@/components/sections/FaqList";
import FlowSteps from "@/components/sections/FlowSteps";
import HeadReflexZones from "@/components/sections/HeadReflexZones";
import LateHoursNote from "@/components/sections/LateHoursNote";
import PageHero from "@/components/sections/PageHero";
import RelatedLinkCard from "@/components/sections/RelatedLinkCard";
import Container from "@/components/ui/Container";
import { Label, Mark } from "@/components/ui/Emphasis";
import FadeIn from "@/components/ui/FadeIn";
import PriceLabel from "@/components/ui/PriceLabel";
import SectionHeading from "@/components/ui/SectionHeading";
import StarRating from "@/components/ui/StarRating";
import { weekdayCloseHour } from "@/lib/business-hours";
import { getImages, getMenus, getSettings } from "@/lib/cms";
import { heavy } from "@/lib/heavy-font";
import { buildMetadata, faqJsonLd, JsonLd } from "@/lib/seo";
import type { Faq, Menu } from "@/lib/types";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildMetadata({
    title: "前橋のヘッドスパ｜男性専用サロン",
    description:
      "前橋でヘッドスパをお探しの男性へ。男性専用のサロンで、マイクロスコープでの頭皮確認から肩までのケアまで。頭浸浴付きの50分「浄」、ヘッドスパだけのご利用もOK。平日は23時まで。",
    path: "/menu/head-spa",
  });
}

/** 一番よく開かれている質問。答えの下にLINEボタンを置く */
const RESERVE_QUESTION = "予約はどうすればいいですか？";
const RESERVE_FAQ_ID = "head-spa-faq-reserve";

const HEAD_SPA_FAQS: Faq[] = [
  {
    question: "髪を切らなくても、ヘッドスパだけ受けられますか？",
    answer:
      "はい、受けられます。カットの予定がない日も大歓迎です。ヘッドスパだけ、フェイシャルと組み合わせてなど、お選びいただけます。",
  },
  {
    question: "ヘッドスパと一緒に、カットもお願いできますか？",
    answer:
      "はい、できます。当店は男性専用の理容室なので、カットとシェービングも一緒に受けられます。「月」「浄」のコースは、どちらもカット＋シェービング＋ヘッドスパのセットです。フェイシャルを合わせることもできます。",
  },
  {
    question: "薄毛が気になり始めました。ヘッドスパを受けてもいいですか？",
    answer:
      "はい。「そろそろ頭皮のことを考えたい」と来られる方もいらっしゃいます。最初にマイクロスコープで今の頭皮の状態を一緒に確認し、頭皮を清潔に保ち、いたわるケアを行います。髪が生える・増えることをお約束するものではありません。頭皮を集中的にケアしたい方には、育毛メニューのご相談も承っています。",
  },
  {
    question: "仕事帰りの遅い時間でも受けられますか？",
    answer:
      "はい。平日は13:00〜23:00で営業しています（完全予約制・不定休）。お仕事が終わってからでもご利用いただけます。空いている時間はLINEでお問い合わせください。",
  },
  {
    question: "美容やヘッドスパの知識がなくても大丈夫ですか？",
    answer:
      "大丈夫です。最初のカウンセリングで、今日の状態や気になることを伺います。うまく言葉にできなくても問題ありません。",
  },
  {
    question: "「浄」（50分）では何をしますか？",
    answer:
      "オイルをなじませてスチームで温め、炭酸シャンプーと頭皮に合ったシャンプーで洗い、頭浸浴（炭酸泉）、保湿クリームでのヘッドマッサージ、仕上げの肩マッサージまで行います。頭浸浴は50分コースだけの工程です。",
  },
  {
    question: RESERVE_QUESTION,
    answer:
      "公式LINEからご予約・ご相談いただけます。どのメニューを選べばよいか迷う場合も、LINEでお気軽にご相談ください。",
  },
].map((f, i) => ({
  ...f,
  id: f.question === RESERVE_QUESTION ? RESERVE_FAQ_ID : `head-spa-faq-${i + 1}`,
  category: "head_spa",
  sort_order: i + 1,
  is_published: true,
}));

const SPA_FLOW = [
  {
    title: "カウンセリング",
    body: "今日の状態と気になることを伺います。うまく言葉にできなくても大丈夫です。",
    icon: MessageCircle,
  },
  {
    title: "マイクロスコープ診断",
    body: "専用のマイクロスコープで頭皮を拡大し、施術前の状態をモニターで一緒に確認します。",
    icon: Microscope,
  },
  {
    title: "ヘッドスパ施術",
    body: "指の腹と手のひらでリズムをつくり、側頭部・後頭部から首の付け根まで、圧を抜かずに届かせていきます。",
    icon: Hand,
  },
  {
    title: "肩までのケア",
    body: "頭だけで終わらせません。デスクワークで固まった首・肩のこわばりまでほぐします。",
    icon: Waves,
  },
  {
    title: "頭皮の再確認",
    body: "同じマイクロスコープで、施術後の頭皮の変化を一緒に確認します。",
    icon: Microscope,
  },
  {
    title: "アフターカウンセリング",
    body: "ご自宅でのケアや、次回までのペースをご案内します。",
    icon: ClipboardCheck,
  },
];

const SLEEP_STATS = [
  {
    label: "深い睡眠時間",
    value: "最大2.3倍",
    detail: "31分 → 73分（施術当夜）",
    icon: Moon,
  },
  {
    label: "深い睡眠の持続性スコア",
    value: "過去最高 93点",
    detail: "施術前3夜平均70.7点から上昇",
    icon: TrendingUp,
  },
  {
    label: "睡眠時心拍数",
    value: "平均 −5.0bpm",
    detail: "施術後、低下が4日間持続",
    icon: HeartPulse,
  },
];

const SLEEP_DATA = [
  { label: "50代男性", value: 135 },
  { label: "20代女性", value: 133 },
  { label: "50代女性", value: 32 },
  { label: "30代男性", value: 7 },
  { label: "40代女性", value: 0 },
];

const JO_STEPS = [
  {
    verb: "温める",
    short: "オイル＋スチーム",
    body: "オイルをなじませ、浸透を高めるためにスチームと一緒に温めていきます。",
  },
  {
    verb: "洗う",
    short: "炭酸シャンプー",
    body: "炭酸シャンプーと、頭皮の状態に合ったシャンプーで、頭皮をゆるめながら洗っていきます。",
  },
  {
    verb: "浸す",
    short: "頭浸浴（炭酸泉）",
    body: "炭酸泉に頭を浸し、毛穴まわりをすっきりさせながら、頭の疲れをゆるめていきます。",
    joOnly: true,
  },
  {
    verb: "ほぐす",
    short: "ヘッドマッサージ・首まで",
    body: "保湿クリームをしっかりなじませ、頭皮の筋肉をほぐしていきます。首のこりにもアプローチします。",
  },
  {
    verb: "肩をもみほぐす",
    short: "最後に、肩のマッサージ",
    body: "最後は肩。手を抜かず、しっかりほぐして終わります。",
  },
];

const VOICES = [
  {
    title: "普通の美容室のヘッドスパより、ずっと本格的でした。",
    body: "頭を触られているうちに、いつの間にか力が抜けていました。",
    person: "40代・男性",
  },
  {
    title: "頭浸浴でお湯が流れる音を聞いていたら、途中から記憶がないくらい寝落ちしていました。",
    body: "仕事の合間に受けたのに、驚くほどリセットされた感覚があります。",
    person: "30代・男性",
  },
  {
    title: "マイクロスコープで自分の頭皮を見せてもらったのは初めてで、正直驚きました。",
    body: "施術後は同じ画面で変化も見られて、納得感がありました。",
    person: "50代・男性",
  },
];

/** コースの見せ方。金額と予約枠の時間は menus から出す */
const COURSES = [
  {
    key: "jo",
    name: "浄",
    kana: "じょう",
    minutes: 50,
    body: "オイルとスチームで温め、炭酸泉に頭を浸す「頭浸浴」まで。頭から肩までじっくりほぐします。",
    setSlug: "headspa-jo",
    soloSlug: "headspa-solo-jo",
    recommended: true,
  },
  {
    key: "tsuki",
    name: "月",
    kana: "つき",
    minutes: 35,
    body: "頭皮のクレンジングと保湿を行うコース。定期的なケアや、お時間が限られる日に。",
    setSlug: "headspa-tsuki",
    soloSlug: "headspa-solo-tsuki",
    recommended: false,
  },
];

const textLink =
  "border-b border-brown pb-0.5 text-sm text-brown transition-opacity hover:opacity-70";

function PriceRow({ label, menu, big }: { label: React.ReactNode; menu?: Menu; big: string }) {
  if (!menu) return null;
  return (
    <div className="flex items-end justify-between gap-3 border-t border-beige py-3">
      <span className="text-sm leading-snug text-charcoal">
        <span className="font-bold text-ink">{label}</span>
        {menu.duration_min && (
          <span className="block text-xs text-charcoal-light">ご予約の時間 約{menu.duration_min}分</span>
        )}
      </span>
      <PriceLabel
        menu={{ ...menu, price_note: "税込" }}
        className="shrink-0 text-accent"
        amountClassName={`${big} text-[28px] leading-none`}
      />
    </div>
  );
}

export default async function HeadSpaPage() {
  const [settings, menus, images] = await Promise.all([
    getSettings(),
    getMenus(),
    getImages(),
  ]);
  const bySlug = (slug: string) => menus.find((m) => m.slug === slug);
  /** 「7,700円から」の形で見せる。メニューが見つからないときは金額を書かない */
  const fromPrice = (slug: string) => {
    const m = bySlug(slug);
    return {
      price_yen: m?.price_yen ?? null,
      price_status: m?.price_status ?? ("hidden" as const),
      price_note: null,
    };
  };
  const big = heavy.className;
  const closeHour = weekdayCloseHour(settings.business_hours_weekday);

  const lineButton = (section: string) => (
    <LineCtaLink
      href={settings.line_url}
      ctaType="line_inline"
      section={section}
      menu="head_spa"
      className="block w-full rounded-md bg-line-green py-4 text-center text-lg font-bold text-white transition-opacity hover:opacity-85"
    >
      {settings.cta_primary_label}
    </LineCtaLink>
  );

  const factBox = "rounded-md border border-beige bg-white px-2 py-4 text-center";
  const factNumber = `${big} text-[30px] leading-tight text-accent`;

  return (
    <>
      <JsonLd data={faqJsonLd(HEAD_SPA_FAQS)} />
      <PageHero
        en="Head Spa"
        title="前橋のヘッドスパ（男性専用）"
        lead={
          "前橋の男性専用サロンで受けられる、本格的なヘッドスパです。\n「気持ちよかった」で終わらせない。カウンセリングからマイクロスコープでの頭皮確認まで含めています。"
        }
        imageUrl={images.head_spa_hero?.url}
        imageAlt={images.head_spa_hero?.alt}
      />

      {/* ひと目で分かる4つ */}
      <section className="bg-paper-dark py-10 md:py-16">
        <Container>
          <h2 className="mb-5 text-center font-sans-jp! text-lg font-bold! tracking-normal! text-ink">
            まず、これだけ。
          </h2>
          <div className="mx-auto grid max-w-3xl grid-cols-2 gap-3 md:grid-cols-4">
            <div className={factBox}>
              <PriceLabel
                menu={fromPrice("headspa-solo-tsuki")}
                className="text-accent"
                amountClassName={factNumber}
              />
              <span className="font-bold text-ink">〜</span>
              <p className="text-xs font-bold text-ink">ヘッドスパだけ</p>
            </div>
            <div className={factBox}>
              <PriceLabel
                menu={fromPrice("headspa-tsuki")}
                className="text-accent"
                amountClassName={factNumber}
              />
              <span className="font-bold text-ink">〜</span>
              <p className="text-[11px] font-bold tracking-tighter text-ink sm:text-xs">カット＋シェービング付き</p>
            </div>
            <div className={factBox}>
              {closeHour ? (
                <p className="font-bold text-ink">
                  <span className={factNumber}>{closeHour}</span> 時まで
                </p>
              ) : (
                <p className="text-sm font-bold text-ink">{settings.business_hours_weekday}</p>
              )}
              <p className="text-xs font-bold text-ink">平日は夜も</p>
            </div>
            <div className={factBox}>
              <p className={`${big} text-[26px] leading-[1.45] text-accent`}>男性専用</p>
              <p className="text-xs font-bold text-ink">知識はいりません</p>
            </div>
          </div>
          <p className="mt-2 text-center text-xs text-charcoal-light">料金は税込です。</p>
          <p className="mt-5 text-center text-ink">
            <Mark>カットと一緒でも、</Mark>
            <br className="sm:hidden" />
            <Mark>ヘッドスパだけでも、受けられます。</Mark>
          </p>
          <div className="mx-auto mt-5 max-w-sm">{lineButton("head_spa_top")}</div>
          <p className="mt-3 text-center text-xs text-charcoal-light">{settings.cta_sub_label}</p>
        </Container>
      </section>

      {/* コース */}
      <section className="py-14 md:py-24">
        <Container>
          <SectionHeading en="Menu">
            コースは、
            <br className="sm:hidden" />
            「浄」と「月」の2つ
          </SectionHeading>
          <FadeIn>
            <div className="mx-auto grid max-w-3xl gap-6 md:grid-cols-2">
              {COURSES.map((course) => (
                <div
                  key={course.key}
                  className={`relative flex flex-col rounded-md bg-white p-5 ${
                    course.recommended ? "border-2 border-accent" : "border border-beige"
                  }`}
                >
                  {course.recommended && (
                    <span className="absolute -top-3.5 left-4">
                      <Label>はじめての方におすすめ</Label>
                    </span>
                  )}
                  <h3 className="flex items-baseline gap-2 text-ink">
                    <span className={`${big} text-4xl tracking-normal`}>{course.name}</span>
                    <span className="text-xs text-charcoal-light">（{course.kana}）</span>
                    <span className="ml-auto font-bold">
                      <span className={`${big} text-3xl text-accent`}>{course.minutes}</span> 分
                    </span>
                  </h3>
                  <p className="mb-4 mt-2 flex-1 text-sm leading-relaxed text-charcoal-light">
                    {course.body}
                  </p>
                  <PriceRow label="ヘッドスパだけ" menu={bySlug(course.soloSlug)} big={big} />
                  <PriceRow
                    label={
                      <>
                        カット＋<span className="inline-block">シェービング付き</span>
                      </>
                    }
                    menu={bySlug(course.setSlug)} big={big} />
                </div>
              ))}
            </div>
            <p className="mt-4 text-center text-xs leading-relaxed text-charcoal-light">
              ※カット付きのコースは、初めての方は
              <br className="sm:hidden" />
              カウンセリングなどで30分ほど長くなります。
            </p>
            <p className="mx-auto mt-7 max-w-2xl text-center text-sm leading-loose text-charcoal-light">
              「寝ても疲れが取れた感じがしない」方には、
              <br />
              月に一度、50分の「浄」をおすすめしています。
            </p>
            <p className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-3">
              <Link href="/menu/first-grooming" className={textLink}>
                フェイシャルも合わせたい方へ
              </Link>
              <Link href="/menu" className={textLink}>
                すべての料金を見る
              </Link>
            </p>
          </FadeIn>
        </Container>
      </section>

      {/* 反射区（よく触られているので、離れやすい所より前に置く） */}
      <section className="bg-paper-dark py-14 md:py-24">
        <Container>
          <SectionHeading en="Reflex Zone">頭の「反射区」</SectionHeading>
          <FadeIn>
            <p className="mx-auto -mt-4 mb-8 max-w-2xl text-center text-sm leading-loose text-charcoal-light">
              頭の場所と体の各部がつながっている、
              <br />
              と考える方法です。
              <br />
              お悩みを伺いながら、ゆっくりほぐします。
            </p>
            <HeadReflexZones />
            <p className="mt-4 text-center text-xs text-charcoal-light">
              ※反射区は考え方の一つです。
              <br />
              効果を保証するものではありません。
            </p>
          </FadeIn>
        </Container>
      </section>

      {/* 「浄」の5つの工程 */}
      <section className="bg-ink py-14 text-paper md:py-24">
        <Container>
          <p className="mb-3 text-center text-xs uppercase tracking-[0.3em] text-beige">Jo</p>
          <h2 className="mb-2 text-center text-2xl md:text-3xl">
            「浄」は、
            <span className={`${big} mx-1 text-5xl text-marker`}>50</span>
            分で
            <br className="sm:hidden" />
            5つの工程
          </h2>
          <p className="mb-6 text-center text-xs text-beige">押すと、くわしい説明が開きます</p>
          <FadeIn>
            <ol className="mx-auto max-w-xl border-t border-beige/25">
              {JO_STEPS.map((f, i) => (
                <li key={f.verb} className="border-b border-beige/25">
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center gap-4 py-4 [&::-webkit-details-marker]:hidden">
                      <span className={`${big} w-8 shrink-0 text-center text-3xl leading-none text-marker`}>
                        {i + 1}
                      </span>
                      <span className="flex-1">
                        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="text-lg font-bold leading-snug">{f.verb}</span>
                          {f.joOnly && <Label>「浄」だけの工程</Label>}
                        </span>
                        <span className="block text-sm text-beige">{f.short}</span>
                      </span>
                      <span aria-hidden="true" className="text-xl text-beige transition-transform group-open:rotate-45">
                        ＋
                      </span>
                    </summary>
                    <p className="pb-5 pl-12 pr-2 text-sm leading-loose text-beige">{f.body}</p>
                  </details>
                </li>
              ))}
            </ol>
            {/* 動画枠: 施術動画が用意でき次第ここに挿入する */}
          </FadeIn>
        </Container>
      </section>

      {/* 当日の流れ・資格 */}
      <section className="py-14 md:py-20">
        <Container>
          <SectionHeading en="Flow">
            最初と最後に、
            <br className="sm:hidden" />
            頭皮を一緒に見ます
          </SectionHeading>
          <FadeIn>
            <p className="mx-auto -mt-4 max-w-2xl text-center text-sm leading-loose text-charcoal-light">
              専用のマイクロスコープで頭皮を拡大し、
              <br />
              <Mark>施術の前と後を、同じ画面で確認します。</Mark>
            </p>
            <details className="group mx-auto mt-7 max-w-xl rounded-md border border-beige bg-white px-5">
              <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-bold text-ink [&::-webkit-details-marker]:hidden">
                当日の流れ（6つ）を見る
                <span aria-hidden="true" className="text-xl text-accent transition-transform group-open:rotate-45">
                  ＋
                </span>
              </summary>
              <div className="pb-6 pt-2">
                <FlowSteps steps={SPA_FLOW} />
              </div>
            </details>
            <CertificateBadge
              imageUrl="/images/certificate-headspa.png"
              imageAlt="ヘッドスパニスト養成講座 修了証"
              label="認定資格"
              title="認定ヘッドスパニスト養成講座を修了したスタッフが担当します。"
              className="mt-8"
            />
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
            <div className="mx-auto grid max-w-4xl gap-4 md:grid-cols-3 md:gap-6">
              {VOICES.map((v) => (
                <figure key={v.person} className="flex flex-col rounded-md bg-ink p-6">
                  <StarRating rating={5} className="mb-3 justify-start" />
                  <blockquote className="flex-1">
                    <p className="text-[17px] font-bold leading-relaxed text-marker">「{v.title}</p>
                    <p className="mt-3 text-sm leading-loose text-beige">{v.body}」</p>
                  </blockquote>
                  <figcaption className="mt-4 text-xs text-greige">{v.person}</figcaption>
                </figure>
              ))}
            </div>
            <p className="mt-5 text-center text-xs text-greige">※個人の感想です。</p>
          </FadeIn>
        </Container>
      </section>

      {/* 予約の手順 */}
      <section id="reserve" className="scroll-mt-20 py-14 md:py-24">
        <Container>
          <p className="mb-3 text-center text-xs uppercase tracking-[0.3em] text-brown">Reserve</p>
          <h2 className="mb-8 text-center text-2xl text-ink md:text-3xl">
            予約は、LINEで
            <span className={`${big} mx-1 text-5xl text-accent`}>1</span>分。
          </h2>
          <div className="mx-auto max-w-[520px]">
            <LineSteps settings={settings} section="head_spa_steps" />
            <p className="mt-7 text-center text-sm text-charcoal-light">{settings.cta_sub_label}</p>
          </div>
        </Container>
      </section>

      <LateHoursNote
        settings={settings}
        className="bg-paper-dark"
        lead="平日は夜まで営業しています。仕事帰りに、頭をゆるめてからお帰りください。"
      />

      {/* 眠りのデータ */}
      <section className="py-14 md:py-24">
        <Container>
          <SectionHeading en="Data">
            データで見る、
            <br className="sm:hidden" />
            「浄」を受けた夜の変化
          </SectionHeading>
          <FadeIn>
            <div className="mx-auto max-w-2xl">
              {SLEEP_STATS.map((s) => (
                <div key={s.label} className="flex items-center gap-4 border-b border-beige py-4">
                  <s.icon className="h-6 w-6 shrink-0 text-brown" strokeWidth={1.75} aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold leading-snug text-ink">{s.label}</p>
                    <p className={`${big} text-[26px] leading-snug text-accent`}>{s.value}</p>
                    <p className="text-xs text-charcoal-light">{s.detail}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mx-auto mt-6 max-w-2xl text-xs leading-loose text-charcoal-light">
              ※市販の睡眠計測デバイスを使った、当サロンのモニター調査（5名・延べ35夜、2026年4〜6月）で観察された代表的な変化の例です。学術的な統計検定を行ったものではなく、効果には個人差があります。
            </p>

            <details className="group mx-auto mt-6 max-w-2xl">
              <summary className="cursor-pointer text-center text-sm text-brown underline underline-offset-4 [&::-webkit-details-marker]:hidden">
                対象者ごとの詳しいデータを見る
              </summary>
              <div className="mt-6 rounded-sm border border-beige bg-paper-dark p-6 md:p-8">
                <p className="mb-1 text-center font-serif-jp text-sm text-ink">
                  深い睡眠の指標　変化率（施術前夜 → 「浄」施術当夜）
                </p>
                <p className="mb-6 text-center text-xs text-greige">
                  当サロン独自のモニター調査（5名・延べ35夜）
                </p>
                <EvidenceChart data={SLEEP_DATA} />
              </div>
            </details>
          </FadeIn>
        </Container>
      </section>

      <section className="bg-paper-dark py-14 md:py-24">
        <Container>
          <SectionHeading en="Q&A">
            ヘッドスパの
            <br className="sm:hidden" />
            よくある質問
          </SectionHeading>
          <FadeIn>
            <div className="mx-auto max-w-3xl">
              <FaqList
                faqs={HEAD_SPA_FAQS}
                actions={{
                  [RESERVE_FAQ_ID]: (
                    <>
                      {lineButton("head_spa_faq")}
                      <p className="mt-4 text-center">
                        <a href="#reserve" className={textLink}>
                          画像つきの手順を見る
                        </a>
                      </p>
                    </>
                  ),
                }}
              />
              <p className="mt-8 text-center text-sm leading-loose text-charcoal-light">
                場所・営業時間は{" "}
                <Link href="/access" className="text-brown underline underline-offset-4">
                  アクセス
                </Link>{" "}
                のページをご覧ください。ほかの質問は{" "}
                <Link href="/faq" className="text-brown underline underline-offset-4">
                  よくある質問
                </Link>{" "}
                へ。
              </p>
            </div>
          </FadeIn>
        </Container>
      </section>

      <section className="py-14 md:py-20">
        <Container>
          <RelatedLinkCard
            href="/gift"
            imageUrl="/images/gift_banner_headspa.jpg"
            imageAlt="ギフトチケットのイメージ"
            eyebrow="Gift"
            title="ギフトにも最適です"
            description="大切な方に「整える時間」を贈る、umbrellaのグルーミングギフト。"
          />
        </Container>
      </section>

      <CtaSection
        settings={settings}
        heading="月に一度、頭からリセットする。"
        body="初めての方も、LINEからお気軽にご相談ください。"
        section="head_spa_bottom"
        menu="head_spa"
      />
    </>
  );
}
