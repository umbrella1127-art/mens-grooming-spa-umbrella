import {
  ClipboardCheck,
  Droplet,
  Droplets,
  Hand,
  HeartPulse,
  MessageCircle,
  Microscope,
  Moon,
  Sparkles,
  TrendingUp,
  Waves,
} from "lucide-react";
import Link from "next/link";
import CertificateBadge from "@/components/sections/CertificateBadge";
import CtaSection from "@/components/sections/CtaSection";
import EvidenceChart from "@/components/sections/EvidenceChart";
import FaqList from "@/components/sections/FaqList";
import FlowSteps from "@/components/sections/FlowSteps";
import HeadReflexZones from "@/components/sections/HeadReflexZones";
import LateHoursNote from "@/components/sections/LateHoursNote";
import MenuCard from "@/components/sections/MenuCard";
import PageHero from "@/components/sections/PageHero";
import RelatedLinkCard from "@/components/sections/RelatedLinkCard";
import Container from "@/components/ui/Container";
import FadeIn from "@/components/ui/FadeIn";
import SectionHeading from "@/components/ui/SectionHeading";
import StarRating from "@/components/ui/StarRating";
import { getImages, getMenus, getSettings } from "@/lib/cms";
import { buildMetadata, faqJsonLd, JsonLd } from "@/lib/seo";
import type { Faq } from "@/lib/types";

export const revalidate = 3600;

export async function generateMetadata() {
  return buildMetadata({
    title: "前橋のヘッドスパ｜男性専用サロン",
    description:
      "前橋でヘッドスパをお探しの男性へ。男性専用のサロンで、マイクロスコープでの頭皮確認から肩までのケアまで。頭浸浴付きの50分「浄」、ヘッドスパだけのご利用もOK。平日は23時まで。",
    path: "/menu/head-spa",
  });
}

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
      "はい。平日は17:00〜23:00で営業しています（完全予約制・不定休）。お仕事が終わってからでもご利用いただけます。空いている時間はLINEでお問い合わせください。",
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
    question: "施術中は、話しかけられますか？",
    answer:
      "ヘッドスパの間は、落ち着いた照明と歌詞のない音楽の中で、話しかけられることはありません。",
  },
  {
    question: "予約はどうすればいいですか？",
    answer:
      "公式LINEからご予約・ご相談いただけます。どのメニューを選べばよいか迷う場合も、LINEでお気軽にご相談ください。",
  },
].map((f, i) => ({
  ...f,
  id: `head-spa-faq-${i + 1}`,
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
    title: "オイルを塗布し、スチームで温める",
    body: "オイルをなじませ、浸透を高めるためにスチームと一緒に温めていきます。",
    icon: Droplet,
  },
  {
    title: "炭酸シャンプー＆頭皮に合わせたシャンプー",
    body: "炭酸シャンプーと、頭皮の状態に合ったシャンプーで、頭皮をゆるめながら洗っていきます。",
    icon: Sparkles,
  },
  {
    title: "頭浸浴（炭酸泉）",
    body: "炭酸泉に頭を浸し、毛穴まわりをすっきりさせながら、頭の疲れをゆるめていきます。50分コースだけの工程です。",
    icon: Droplets,
  },
  {
    title: "保湿クリームでヘッドマッサージ",
    body: "保湿クリームをしっかりなじませ、頭皮の筋肉をほぐしていきます。首のこりにもアプローチします。",
    icon: Hand,
  },
  {
    title: "仕上げの肩マッサージ",
    body: "最後は肩。手を抜かず、しっかりほぐして終わります。",
    icon: Waves,
  },
];

const VOICES = [
  {
    quote:
      "普通の美容室のヘッドスパより、ずっと本格的でした。頭を触られているうちに、いつの間にか力が抜けていました。",
    person: "40代・男性",
  },
  {
    quote:
      "頭浸浴でお湯が流れる音を聞いていたら、途中から記憶がないくらい寝落ちしていました。仕事の合間に受けたのに、驚くほどリセットされた感覚があります。",
    person: "30代・男性",
  },
  {
    quote:
      "マイクロスコープで自分の頭皮を見せてもらったのは初めてで、正直驚きました。施術後は同じ画面で変化も見られて、納得感がありました。",
    person: "50代・男性",
  },
];

export default async function HeadSpaPage() {
  const [settings, menus, images] = await Promise.all([
    getSettings(),
    getMenus(),
    getImages(),
  ]);
  const spaMenus = menus.filter((m) => m.category === "head_spa");
  const soloMenus = menus.filter((m) => m.category === "head_spa_solo");
  const mimitsubo = menus.find((m) => m.category === "mimitsubo");

  return (
    <>
      <JsonLd data={faqJsonLd(HEAD_SPA_FAQS)} />
      <PageHero
        en="Head Spa"
        title="前橋のヘッドスパ（男性専用）"
        lead={
          "前橋の男性専用サロンで受けられる、本格的なヘッドスパです。\n「気持ちよかった」で終わらせない。カウンセリングからマイクロスコープでの頭皮確認まで含めています。\n※男性専用のサロンです。"
        }
        imageUrl={images.head_spa_hero?.url}
        imageAlt={images.head_spa_hero?.alt}
      />

      <section className="py-16 md:py-24">
        <Container>
          <SectionHeading en="Menu">
            ヘッドスパは、カットと一緒に受けられます
          </SectionHeading>
          <FadeIn>
            <p className="mx-auto mb-10 max-w-2xl text-center text-sm leading-loose text-charcoal-light">
              ヘッドスパのお店を探していて、
              <br className="sm:hidden" />
              「ここはカットも一緒にできるんだ」と
              <br className="sm:hidden" />
              来てくださる方もいらっしゃいます。
              <br />
              「月」「浄」は、どちらも
              <br className="sm:hidden" />
              カットとシェービングが付いたコースです。
              <br />
              髪を切る日に、頭皮まで一度に整えられます。
            </p>
            <CertificateBadge
              imageUrl="/images/certificate-headspa.png"
              imageAlt="ヘッドスパニスト養成講座 修了証"
              label="認定資格"
              title="認定ヘッドスパニスト養成講座を修了したスタッフが担当します。"
              className="mb-10"
            />
            <div className="grid gap-6 md:grid-cols-2">
              {spaMenus.map((menu) => (
                <MenuCard key={menu.slug} menu={menu} />
              ))}
            </div>
            <p className="mx-auto mt-8 max-w-2xl text-center text-sm leading-loose text-charcoal-light">
              「とにかく疲れている」「寝ても疲れが取れた感じがしない」という方には、
              月1回しっかりリセットできる50分の「浄」をおすすめしています。
            </p>
            <p className="mx-auto mt-4 max-w-2xl text-center text-sm leading-loose text-charcoal-light">
              フェイシャルも合わせて、身だしなみをまとめて整えたい方は{" "}
              <Link
                href="/menu/first-grooming"
                className="text-brown underline underline-offset-4"
              >
                初回グルーミングコース
              </Link>{" "}
              をご覧ください。
            </p>
          </FadeIn>
        </Container>
      </section>

      {soloMenus.length > 0 && (
        <section className="bg-paper-dark py-16 md:py-24">
          <Container>
            <SectionHeading en="No Cut">カットの予定がない日も、大歓迎です</SectionHeading>
            <FadeIn>
              <p className="mx-auto mb-8 max-w-2xl text-center text-sm leading-loose text-charcoal-light">
                髪を切る予定がなくても、頭皮とお肌だけをしっかり整えたい日はご利用ください。
                ヘッドスパだけ、フェイシャルと組み合わせて、どちらもお選びいただけます。
              </p>
              <div className="grid gap-6 sm:grid-cols-2">
                {soloMenus.map((menu) => (
                  <MenuCard key={menu.slug} menu={menu} />
                ))}
              </div>
              <p className="mt-6 text-center text-xs text-greige">
                その他の組み合わせもございます。詳しくはLINEでご相談ください。
              </p>
            </FadeIn>
          </Container>
        </section>
      )}

      <LateHoursNote
        settings={settings}
        lead="平日は夜まで営業しています。仕事帰りに、頭をゆるめてからお帰りください。"
      />

      <section className="pb-16 md:pb-24">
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

      <section className="bg-ink py-16 text-paper md:py-24">
        <Container>
          <SectionHeading en="Jo — 50min" tone="light">
            50分「浄」で行うこと
          </SectionHeading>
          <FadeIn>
            <ol className="mx-auto max-w-2xl space-y-3">
              {JO_STEPS.map((f, i) => (
                <li key={f.title} className="flex gap-4 rounded-sm bg-charcoal p-5">
                  <div className="flex shrink-0 flex-col items-center gap-2">
                    <span className="font-serif-jp text-xs tracking-wider text-beige">0{i + 1}</span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-full border border-beige/40">
                      <f.icon className="h-4 w-4 text-beige" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                  </div>
                  <div>
                    <p className="mb-1.5 font-serif-jp text-base text-paper">{f.title}</p>
                    <p className="text-sm leading-loose text-beige">{f.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <p className="mx-auto mt-6 max-w-2xl text-center text-xs leading-loose text-beige">
              ヘッドスパの間は、落ち着いた照明と歌詞のない音楽の中で、話しかけられることもありません。
            </p>
            {/* 動画枠: 施術動画が用意でき次第ここに挿入する */}
          </FadeIn>
        </Container>
      </section>

      <section className="py-16 md:py-24">
        <Container>
          <SectionHeading en="Flow">ヘッドスパの流れ</SectionHeading>
          <FadeIn>
            <div className="mx-auto max-w-2xl">
              <FlowSteps steps={SPA_FLOW} />
            </div>
          </FadeIn>
        </Container>
      </section>

      <section className="bg-paper-dark py-16 md:py-24">
        <Container>
          <SectionHeading en="Reflex Zone">頭の「反射区」</SectionHeading>
          <FadeIn>
            <p className="mx-auto -mt-4 mb-8 max-w-2xl text-center text-sm leading-loose text-charcoal-light">
              反射区は、頭の場所と
              <br />
              体の各部がつながっていると考える方法です。
              <br />
              umbrellaのヘッドスパでは、
              <br />
              お悩みを伺いながら、ゆっくりほぐしていきます。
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

      <section className="py-16 md:py-24">
        <Container>
          <SectionHeading en="Data">
            データで見る、「浄」を受けた夜の変化
          </SectionHeading>
          <FadeIn>
            <p className="mx-auto mb-10 max-w-2xl text-center text-sm leading-loose text-charcoal-light">
              当サロンでは、市販の睡眠計測デバイスを使ったモニター調査を行いました（5名・延べ35夜、2026年4〜6月）。
              50分の「浄」を受けた夜は、施術前と比べて「深い睡眠」に関する指標に変化が見られたというデータが得られています。
            </p>
            <div className="grid gap-5 sm:grid-cols-3">
              {SLEEP_STATS.map((s) => (
                <div
                  key={s.label}
                  className="rounded-sm border border-beige bg-paper-dark p-6 text-center"
                >
                  <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-brown/10">
                    <s.icon className="h-5 w-5 text-brown" strokeWidth={1.75} aria-hidden="true" />
                  </div>
                  <p className="mb-2 text-xs tracking-wider text-brown">
                    {s.label}
                  </p>
                  <p className="mb-2 text-2xl font-medium text-ink md:text-3xl">
                    {s.value}
                  </p>
                  <p className="text-xs text-greige">{s.detail}</p>
                </div>
              ))}
            </div>
            <p className="mx-auto mt-6 max-w-2xl text-center text-xs leading-loose text-greige">
              ※「浄」を受けた方のモニター調査（5名・延べ35夜）で観察された代表的な変化の例です。学術的な統計検定を行ったものではなく、効果には個人差があります。
            </p>

            <details className="group mx-auto mt-8 max-w-2xl">
              <summary className="cursor-pointer text-center text-xs tracking-wider text-brown [&::-webkit-details-marker]:hidden">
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

      <section className="bg-charcoal py-16 text-paper md:py-24">
        <Container>
          <SectionHeading en="Voice" tone="light">
            お客様の声
          </SectionHeading>
          <FadeIn>
            <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-3">
              {VOICES.map((v) => (
                <figure
                  key={v.person}
                  className="flex flex-col rounded-sm bg-ink p-6 text-center"
                >
                  <StarRating rating={5} className="mb-4" />
                  <blockquote className="mb-4 flex-1 text-sm leading-loose text-beige">
                    「{v.quote}」
                  </blockquote>
                  <figcaption className="text-xs text-greige">
                    {v.person}
                  </figcaption>
                </figure>
              ))}
            </div>
          </FadeIn>
        </Container>
      </section>

      {mimitsubo && (
        <section className="py-16 md:py-24">
          <Container>
            <SectionHeading en="Option">追加ケア：耳つぼセラピー</SectionHeading>
            <FadeIn>
              <div className="mx-auto max-w-xl">
                <MenuCard menu={mimitsubo} />
                <p className="mt-6 text-center text-xs leading-loose text-greige">
                  耳つぼジュエリーではなく、目立ちにくい耳つぼシールを使用します。
                  リラクゼーション・コンディショニングのための追加ケアとして、ヘッドスパとの組み合わせでご利用いただけます。
                </p>
                <CertificateBadge
                  imageUrl="/images/certificate-mimitsubo.jpg"
                  imageAlt="耳つぼセラピープロ養成講座 修了証"
                  label="認定資格"
                  title="日本耳つぼセラピープロ協会® 認定「耳つぼセラピープロ養成講座」修了"
                  className="mt-6"
                />
              </div>
            </FadeIn>
          </Container>
        </section>
      )}

      <section className="py-16 md:py-24">
        <Container>
          <SectionHeading en="Q&A">ヘッドスパのよくある質問</SectionHeading>
          <FadeIn>
            <div className="mx-auto max-w-3xl">
              <FaqList faqs={HEAD_SPA_FAQS} />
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
