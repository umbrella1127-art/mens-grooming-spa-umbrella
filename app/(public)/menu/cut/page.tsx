import Link from "next/link";
import LineCtaLink from "@/components/analytics/LineCtaLink";
import CtaSection from "@/components/sections/CtaSection";
import FaqList from "@/components/sections/FaqList";
import LateHoursNote from "@/components/sections/LateHoursNote";
import MenuCard from "@/components/sections/MenuCard";
import PageHero from "@/components/sections/PageHero";
import Container from "@/components/ui/Container";
import FadeIn from "@/components/ui/FadeIn";
import SectionHeading from "@/components/ui/SectionHeading";
import { getImages, getMenus, getSettings } from "@/lib/cms";
import { EXPERIENCE_MENU, EXPERIENCE_MENU_ACTIVE } from "@/lib/experience-menu";
import { MENU_GROUPS } from "@/lib/menu-list";
import { buildMetadata, faqJsonLd, JsonLd } from "@/lib/seo";
import type { Faq } from "@/lib/types";
import PageFacts, { factNumberClass } from "@/components/sections/PageFacts";
import { Mark } from "@/components/ui/Emphasis";
import MoreText from "@/components/ui/MoreText";
import { weekdayCloseHour } from "@/lib/business-hours";
import { heavy } from "@/lib/heavy-font";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildMetadata({
    title: "前橋のメンズカット｜30代後半・40代からの身だしなみ",
    description:
      "前橋市小相木町の男性専用理容室。骨格やくせ毛に合わせたメンズカットと、フルフラットシャンプー、肩のマッサージ。平日は23時まで営業、高崎方面からもお越しいただけます。",
    path: "/menu/cut",
  });
}

type Para = string | { b: string };

interface Story {
  en: string;
  title: string;
  paragraphs: Para[];
}

const INTRO: Para[] = [
  "30代も半ばを過ぎた頃から、自分の変化を感じることはありませんか。",
  "以前より髪がまとまりにくくなった。ふと鏡を見ると、目元のシワが気になる。写真に写った自分を見て、「なんだか老けたな」と感じる。",
  "若い頃はそれほど気にしていなかった、頭皮や肌、そして自分自身のニオイ。年齢を重ねるにつれて、気になることも少しずつ変わってきます。",
  "そして、もう一つ。",
  { b: "自分がどう見られているか。" },
  "仕事で人と会うとき、女性と接するとき、家族と過ごすとき。自分では気づかない部分も、相手には見えているかもしれません。",
  "だからこそ、大人の男性にとって身だしなみは、髪型だけでは十分ではないと私は考えています。",
  "髪を整え、頭皮をいたわり、顔の肌までケアする。",
  "前橋市小相木町のMEN'S GROOMING SPA umbrellaは、そんな大人の男性のためのグルーミングを大切にしている男性専用理容室です。",
];

const STORIES: Story[] = [
  {
    en: "Bone Structure",
    title: "今の自分に似合う髪型を。",
    paragraphs: [
      "若い頃から、ずっと同じ髪型にしていませんか。もちろん、気に入った髪型を続けるのもいいと思います。",
      "ただ、30代半ばを過ぎた頃から、髪質やくせの変化を感じる男性もいらっしゃいます。以前と同じようにセットしても、なんとなく決まらない。そんなこともあるかもしれません。",
      "当店では、頭の形や骨格、髪の生え方などを見ながら、その方に合った髪型を考えています。無理に若く見せるのではなく、今の自分に自然に似合う髪型を。",
      { b: "年齢を重ねた今だからこそ似合う、自然な格好よさを大切にしています。" },
    ],
  },
  {
    en: "Curly Hair",
    title: "くせ毛は、無理に抑えなくてもいい。",
    paragraphs: [
      "「横が膨らんでしまう」「朝、セットしても思うようにまとまらない」。そんな髪の悩みはありませんか。",
      "私は、くせ毛を悪いものだと決めつけてはいません。くせの出方によっては、その自然な動きを生かしたほうが、いい雰囲気になることもあります。",
      "髪の生え方やくせを見ながら、扱いやすい形を考えてカットする。",
      { b: "自分の髪質を無理に変えようとするのではなく、今ある髪を生かす。" },
      "そんな考え方を大切にしています。",
    ],
  },
  {
    en: "Men Only",
    title: "男性だけの空間だから、気を遣わずに過ごせる。",
    paragraphs: [
      "お店に行くと、周りが女性のお客様ばかりで、なんとなく落ち着かない。そんな経験はありませんか。",
      "当店は男性専用の理容室です。女性のお客様に囲まれることも、周りの目を必要以上に気にすることもありません。",
      "ヘッドスパやフェイシャルに興味はあっても、少し恥ずかしいと感じていた男性にも、気兼ねなく体験していただきたいと思っています。",
      "美容に詳しくなくても、無理に会話を盛り上げる必要もありません。初めての方には、髪型や気になることを伺いながら、施術内容もわかりやすくご説明します。",
      { b: "男性だからこそ、気兼ねなく自分の身だしなみを整えられる場所。" },
      "そんな空間を大切にしています。",
    ],
  },
  {
    en: "Shampoo",
    title: "シャンプーは、カットのおまけではありません。",
    paragraphs: [
      "普段、自分で髪を洗うのと、人に洗ってもらうのとでは、感じ方が違いませんか。",
      "当店では、フルフラットのシャンプー台で、横になってシャンプーを受けていただきます。身体を預け、目を閉じて、頭をしっかり洗ってもらう。",
      "仕事のこと、明日の予定、家のこと。普段は何かと考えることが多い男性も、この時間くらいは何も考えずに過ごしていただきたいと思っています。",
      "お客様から、こんな言葉をいただいたことがあります。",
      "「頭を洗ってもらっているのに、疲れも一緒に流してもらっているような感じがします」",
      "髪を洗うことはもちろんですが、その時間そのものを楽しんでいただきたい。",
      { b: "だから、当店ではシャンプーも大切な施術の一つです。" },
    ],
  },
  {
    en: "Shoulder",
    title: "肩のマッサージまでが、私のカットです。",
    paragraphs: [
      "シャンプーが終わったら、最後に肩のマッサージを行います。",
      "私は長年スポーツを続けてきました。その中で、先輩や仲間の肩や身体のケアをする機会がたくさんありました。その経験が、今のサロンワークにもつながっています。",
      "仕事で忙しい男性ほど、自分の身体をいたわる時間は後回しになりがちです。だからこそ、髪を切りに来たときくらいは、少しゆっくりしていただきたい。",
      "実際に、お客様からはこんな言葉もいただいています。",
      "「シャンプーと肩のマッサージだけで、整体に行ったような感覚があります」",
      "髪型が整うことはもちろん大切です。でも、帰るときに「今日も来てよかった」と感じていただけたら、それもうれしいことです。",
      { b: "髪を切るだけでは終わらない。そんな時間を大切にしています。" },
    ],
  },
];

const VOICES = [
  "頭を洗ってもらっているのに、疲れも一緒に流してもらっているような感じがします。",
  "シャンプーと肩のマッサージだけで、整体に行ったような感覚があります。",
];

const CUT_ITEM = MENU_GROUPS.find((g) => g.id === "hair")?.items.find((i) => i.name === "カット");
// 一覧（/menu）と同じデータから引く。「¥7,700」を文中向けに「7,700円」へ整える
const CUT_PRICE = CUT_ITEM ? `${CUT_ITEM.price.replace("¥", "")}円` : null;

const WHY: Para[] = [
  "ある日、ふと鏡を見たとき。「こんなところにシワがあったかな」「最近、なんだか顔が老けた気がする」。そんなふうに感じたことはありませんか。",
  "30代半ばを過ぎた頃から、髪だけでなく、顔や肌の変化が気になり始める男性もいらっしゃいます。",
  "そして、もう一つ意識しておきたいのが、周囲からの見え方です。仕事で人と接するとき、初めて会う人と話すとき、女性と接するとき。自分が思っている以上に、髪型だけでなく、肌の印象や清潔感、ニオイなども身だしなみの一部になります。",
  "若い頃は、髪型を整えるだけで十分だと感じていたかもしれません。でも、年齢を重ねた男性には、それだけでは足りない部分もあると思うのです。",
  "だからといって、無理に若作りをする必要はありません。大切なのは、年齢を重ねた今の自分に合ったケアをすること。",
  `当店では、カットのみのメニューもご用意していますが、基本的にはヘッドスパやフェイシャルなどを組み合わせたグルーミングコースをおすすめしています。${
    CUT_PRICE ? `（カットのみは${CUT_PRICE}（税込）、所要時間は約60分です。はじめての方は、問診を含め約90分です。）` : ""
  }`,
  "ヘッドスパでは、頭皮を清潔に保ち、年齢を重ねた頭皮をいたわるケアを。フェイシャルでは、顔の肌を丁寧にケアし、清潔感のある身だしなみを整えていきます。",
  "ニオイが気になる方にとっても、頭皮や肌を清潔に保つことは日頃の身だしなみの一つです。もちろん、ヘッドスパやフェイシャルだけですべての年齢変化やニオイに対応できるわけではありません。それでも、髪型だけでなく、頭皮や顔まで目を向けるきっかけになればと思っています。",
  "当店は男性専用の理容室です。美容に詳しくなくても、周りの目を気にせず、自然体でお越しいただけます。",
  { b: "若く見せるためではなく、年齢を重ねても清潔感のある、格好いい男性でいるために。" },
  "髪を切る日を、自分自身の身だしなみを見直す日にしてみませんか。",
];

const CUT_FAQS: Faq[] = [
  {
    question: "似合う髪型がわからなくても大丈夫ですか？",
    answer:
      "はい、大丈夫です。髪型の希望をうまく伝えられなくても、頭の形や髪の生え方、くせなどを見ながら、一緒に考えていきます。最初にお話を伺いますので、気になることがあれば遠慮なくお伝えください。",
  },
  {
    question: "30代後半・40代・50代でも似合う髪型にしてもらえますか？",
    answer:
      "はい。当店では、30代半ば以降の男性に向けて、今の自分に似合う髪型を大切にしています。無理に若く見せるのではなく、自然な格好よさを考えてカットします。",
  },
  {
    question: "仕事帰りの遅い時間でも、カットの予約はできますか？",
    answer:
      "はい。平日は13:00〜23:00で営業しています（完全予約制・不定休）。お仕事が終わってからでもご利用いただけます。空いている時間はLINEでお問い合わせください。",
  },
  {
    question: "高崎からでも通えますか？",
    answer:
      "はい。お店は前橋市小相木町にあり、前橋市内のほか、高崎・伊勢崎方面からもお越しいただけます。無料の駐車場がありますので、お車でのご来店が便利です。",
  },
  {
    question: "久しぶりに床屋へ行こうと思っています。昔の床屋とは違いますか？",
    answer:
      "「床屋は少し古くさい」と思われていた時期もありました。今の床屋は、男性の身だしなみを整える場所へと変わってきています。当店にも「久しぶりに床屋へ行ってみよう」と来られて、そのまま通ってくださる方が多くいらっしゃいます。そのうえで当店は、よくある床屋とは少し違います。カットとシェービングに加えて、ヘッドスパやフェイシャルまで一度に整えられる、男性専用の理容室です。",
  },
  {
    question: "カットだけでも予約できますか？",
    answer: `はい。${
      CUT_PRICE ? `カットのみは${CUT_PRICE}（税込）、` : ""
    }所要時間は約60分です（はじめての方は、問診を含め約90分）。ただし、頭皮や肌のケアも大切にしているため、ヘッドスパなどを組み合わせたコースもおすすめしています。`,
  },
  ...(EXPERIENCE_MENU_ACTIVE
    ? [
        {
          question: "はじめてでも、気軽に試せるメニューはありますか？",
          answer: `はい。はじめての方向けに、${EXPERIENCE_MENU.name}（${EXPERIENCE_MENU.price}）をご用意しています。カットとシェービングに、頭のつぼ押し・顔の簡単なマッサージ・鼻毛ワックスから1つお選びいただけます。ヘッドスパやフェイシャルを含む9,900円〜のコースとは別の、お試しのメニューです。`,
        },
      ]
    : []),
  {
    question: "ヘッドスパやフェイシャルを受けたことがないのですが、大丈夫ですか？",
    answer:
      "もちろん大丈夫です。初めての方にも、施術内容をわかりやすくご説明します。わからないことや気になることがあれば、お気軽にご相談ください。",
  },
  {
    question: "コースの所要時間はどれくらいですか？",
    answer: "メニューによって異なります。詳しくはメニューページをご確認ください。",
  },
  {
    question: "予約方法を教えてください。",
    answer: "ご予約・お問い合わせはLINEから承っています。",
  },
].map((f, i) => ({
  ...f,
  id: `cut-faq-${i + 1}`,
  category: "cut",
  sort_order: i + 1,
  is_published: true,
}));

const CLOSING: Para[] = [
  "髪が伸びたら切りに行く。それだけで十分だった頃もあると思います。",
  "でも、30代半ばを過ぎると、髪だけでなく、肌や頭皮のことも少しずつ気になってくる。ふと鏡を見たときの自分の顔。仕事で人と会うときの清潔感。年齢を重ねるほど、自分がどう見られているかも大切になってきます。",
  "だからこそ、髪型だけでなく、頭皮や顔まで整える時間を持ってほしいと思っています。",
  "当店では、骨格やくせ毛に合わせたカットに加え、ヘッドスパやフェイシャルなど、男性のためのグルーミングをご用意しています。そして、フルフラットのシャンプー台や肩のマッサージで、心地よい時間も過ごしていただきたい。",
  "男性専用の空間だからこそ、周りに気を遣わず、自分のための時間を過ごしていただけます。",
  { b: "年齢を重ねても、格好よくありたい。そんな気持ちを、当店は大切にしています。" },
  "次に髪を切る日は、髪だけでなく、自分自身を整える日にしてみませんか。",
];

/** 太字の一言だけを先に見せ、続きは押すと開く */
function Folded({ items }: { items: Para[] }) {
  const key = items.find((p) => typeof p !== "string");
  return (
    <>
      {key && typeof key !== "string" && (
        <p className="mx-auto max-w-xl text-center text-ink">
          <Mark>{key.b}</Mark>
        </p>
      )}
      <MoreText>
        <Paras items={items.filter((p) => p !== key)} />
      </MoreText>
    </>
  );
}

function Paras({ items }: { items: Para[] }) {
  return (
    <div className="mx-auto max-w-2xl space-y-5 text-sm leading-loose text-charcoal-light">
      {items.map((p) =>
        typeof p === "string" ? (
          <p key={p}>{p}</p>
        ) : (
          <p key={p.b} className="text-base">
            <Mark>{p.b}</Mark>
          </p>
        ),
      )}
    </div>
  );
}

export default async function CutPage() {
  const [settings, menus, images] = await Promise.all([
    getSettings(),
    getMenus(),
    getImages(),
  ]);
  const closeHour = weekdayCloseHour(settings.business_hours_weekday);
  const cutMenus = menus.filter((m) => m.category === "first_grooming");

  return (
    <>
      <JsonLd data={faqJsonLd(CUT_FAQS)} />
      <PageHero
        en="Cut"
        title="前橋のメンズカット｜髪を切るだけで、終わらせない。"
        lead={
          "骨格やくせ毛に合わせたカットに、シャンプーと肩のマッサージまで。\nヘッドスパやフェイシャルで、年齢を重ねた男性の身だしなみを整えます。"
        }
        imageUrl={images.owner_cutting?.url}
        imageAlt={images.owner_cutting?.alt}
      />

      <PageFacts
        settings={settings}
        section="cut_top"
        menu="cut"
        items={[
          ...(CUT_ITEM ? [{ value: CUT_ITEM.price, label: "カットのみ（税込）" }] : []),
          { value: "60", unit: "分", label: "初めての方は約90分" },
          ...(closeHour ? [{ value: closeHour, unit: "時まで", label: "平日は夜も" }] : []),
          { value: "男性専用", label: "前橋市小相木町の理容室" },
        ]}
        message={"シャンプーと肩のマッサージまでが、\n当店のカットです。"}
      />

      {EXPERIENCE_MENU_ACTIVE && (
        <section className="py-16 md:py-24">
          <Container>
            <SectionHeading en="First Time">
              はじめての方へ
              <br />
              気軽に体験できるメニュー
            </SectionHeading>
            <FadeIn>
              <div className="mx-auto max-w-2xl space-y-5 text-sm leading-loose text-charcoal-light">
                <p>
                  多くの方に、umbrellaを気軽に体験してほしい。そんな思いで、はじめての方向けの体験メニューをご用意しています。
                </p>
                <div className="rounded-md border-2 border-accent bg-white p-6 text-center">
                  <p className="font-bold text-ink">{EXPERIENCE_MENU.name}</p>
                  <p className={`${factNumberClass} mt-3`}>{EXPERIENCE_MENU.price}</p>
                  <p className="mt-1 text-xs text-charcoal-light">
                    {EXPERIENCE_MENU.audience}／所要時間：{EXPERIENCE_MENU.duration}
                  </p>
                  <p className="mt-5 text-xs tracking-wider text-brown">
                    次の中から、お好きなものを1つお選びいただけます。
                  </p>
                  <ul className="mt-2 space-y-1 text-ink">
                    {EXPERIENCE_MENU.options.map((o) => (
                      <li key={o.label}>
                        ・{o.label}
                        {o.note ? `（${o.note}）` : ""}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="text-center text-base">
                  <Mark>お試しいただくための体験メニューです。</Mark>
                </p>
                <p>
                  ヘッドスパやフェイシャルを組み合わせた、9,900円〜のグルーミングコースとは別のものです。ヘッドスパやフェイシャルは含まれません。
                </p>
                <p>
                  まずはカットとシェービングで、お店の雰囲気や、施術の流れを知っていただければと思っています。
                </p>
                <div className="pt-2 text-center">
                  <LineCtaLink
                    href={settings.line_url}
                    ctaType="line_inline"
                    section="experience_menu"
                    menu="experience"
                    className="inline-block w-full max-w-sm rounded-md bg-line-green py-4 text-lg font-bold text-white transition-opacity hover:opacity-85"
                  >
                    {settings.cta_primary_label}
                  </LineCtaLink>
                  <p className="mt-3 text-xs text-greige">
                    ご予約・ご相談は、LINEから承っています。
                  </p>
                </div>
              </div>
            </FadeIn>
          </Container>
        </section>
      )}

      <section className="bg-paper-dark py-16 md:py-24">
        <Container>
          <SectionHeading en="Concept">
            30代半ばからの男性に、
            <br />
            髪型だけではない身だしなみを。
          </SectionHeading>
          <FadeIn>
            <Folded items={INTRO} />
          </FadeIn>
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container>
          <SectionHeading en="Our Cut">当店のカットで、大切にしていること</SectionHeading>
          <FadeIn>
            <ol className="mx-auto max-w-2xl">
              {STORIES.map((s, i) => (
                <li key={s.en} className="border-b border-beige py-7 first:pt-0">
                  <h3 className="flex items-center gap-4 font-sans-jp! text-lg font-bold! leading-snug tracking-normal! text-ink">
                    <span className={`${heavy.className} w-8 shrink-0 text-center text-4xl leading-none text-accent`}>
                      {i + 1}
                    </span>
                    {s.title}
                  </h3>
                  <div className="mt-4">
                    <Folded items={s.paragraphs} />
                  </div>
                </li>
              ))}
            </ol>
          </FadeIn>
        </Container>
      </section>

      <section className="bg-charcoal py-16 text-paper md:py-24">
        <Container>
          <SectionHeading en="Voice" tone="light">
            お客様の声
          </SectionHeading>
          <FadeIn>
            <div className="mx-auto grid max-w-3xl gap-6 md:grid-cols-2">
              {VOICES.map((v) => (
                <figure key={v} className="rounded-md bg-ink p-6">
                  <blockquote className="text-[17px] font-bold leading-relaxed text-marker">
                    「{v}」
                  </blockquote>
                </figure>
              ))}
            </div>
            <p className="mx-auto mt-6 max-w-2xl text-center text-xs leading-loose text-greige">
              ※お客様からいただいた個人の感想です。施術による効果を保証するものではありません。
            </p>
          </FadeIn>
        </Container>
      </section>

      {cutMenus.length > 0 && (
        <section className="bg-paper-dark py-16 md:py-24">
          <Container>
            <SectionHeading en="Menu">カットを含むメニュー</SectionHeading>
            <FadeIn>
              {CUT_PRICE && (
                <p className="mx-auto mb-10 max-w-2xl text-center text-sm font-bold leading-loose text-ink">
                  カットのみ｜{CUT_PRICE}（税込）
                  <br className="sm:hidden" />
                  所要時間：約60分（はじめての方は約90分）
                </p>
              )}
              <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-2">
                {cutMenus.map((menu) => (
                  <MenuCard key={menu.slug} menu={menu} />
                ))}
              </div>
              <p className="mt-6 text-center text-sm leading-loose text-charcoal-light">
                初めての方は、
                <Link href="/menu/first-grooming" className="text-brown underline underline-offset-4">
                  初回グルーミングコース
                </Link>
                {" "}をご覧ください。ほかのメニューは{" "}
                <Link href="/menu" className="text-brown underline underline-offset-4">
                  メニュー・料金
                </Link>
                {" "}へ。
              </p>
            </FadeIn>
          </Container>
        </section>
      )}

      <LateHoursNote
        settings={settings}
        lead="「久しぶりに床屋へ行ってみよう」という方が増えています。仕事が終わってから、ゆっくりお越しください。"
      />

      <section className="py-16 md:py-24">
        <Container>
          <SectionHeading en="Why">
            カットだけで、
            <br className="sm:hidden" />
            終わらせない理由
          </SectionHeading>
          <FadeIn>
            <Folded items={WHY} />
          </FadeIn>
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container>
          <SectionHeading en="Q&A">カットのよくある質問</SectionHeading>
          <FadeIn>
            <div className="mx-auto max-w-3xl">
              <FaqList faqs={CUT_FAQS} />
              <p className="mt-8 text-center text-sm leading-loose text-charcoal-light">
                場所・営業時間は{" "}
                <Link href="/access" className="text-brown underline underline-offset-4">
                  アクセス
                </Link>
                {" "}のページをご覧ください。
              </p>
            </div>
          </FadeIn>
        </Container>
      </section>

      <section className="bg-paper-dark py-16 md:py-24">
        <Container>
          <SectionHeading en="For You">前橋で、大人の男性が通える
            <br />
            理容室をお探しの方へ</SectionHeading>
          <FadeIn>
            <Folded items={CLOSING} />
            <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-loose text-greige">
              MEN&apos;S GROOMING SPA umbrella／群馬県前橋市小相木町／男性専用理容室
            </p>
          </FadeIn>
        </Container>
      </section>

      <CtaSection
        settings={settings}
        heading="次に髪を切る日は、自分を整える日にしてみませんか。"
        body="ご予約・お問い合わせはLINEから承っています。"
        section="cut_bottom"
        menu="first_grooming"
      />
    </>
  );
}
