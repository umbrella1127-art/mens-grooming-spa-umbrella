import type { Metadata } from "next";
import { Shippori_Mincho } from "next/font/google";
import Image from "next/image";
import LineCtaLink from "@/components/analytics/LineCtaLink";
import LineSteps from "@/components/lp/LineSteps";
import HeadReflexZones from "@/components/sections/HeadReflexZones";
import PriceLabel from "@/components/ui/PriceLabel";
import { getMenus, getSettings } from "@/lib/cms";
import { buildMetadata, SITE_NAME } from "@/lib/seo";

export const revalidate = 3600;

/** このページの大きい言葉だけに使う太い明朝 */
const heavy = Shippori_Mincho({
  weight: ["700"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

/**
 * 売り切るページ（ヘッドスパ）。2026-12-26 井上さんと決めた内容。
 * 検索で見つけてもらう役目は /menu/head-spa に残すので、検索には出さない（noindex・サイトマップにも入れない）。
 * Googleマップの投稿・Instagram・LINEなどから直接来てもらう。
 * 「疲れが取れる」「イライラしなくなる」「仕事の成果が上がる」のような結果の言い切りはしない。
 */
export function generateMetadata(): Metadata {
  return {
    ...buildMetadata({
      title: "月に一度、無になる時間を作る｜ヘッドスパ",
      description:
        "責任が増えてきた40代の男性へ。前橋の男性専用サロンで、何も考えない時間をご用意します。ヘッドスパだけのご利用もできます。ご予約・ご相談はLINEから。",
      path: "/lp/head-spa",
    }),
    robots: { index: false, follow: true },
  };
}

const WORRIES = [
  { before: "寝ても、", key: "疲れが取れない" },
  { before: "休みの日も、", key: "仕事の連絡を見てしまう" },
  { before: "「おじさん」「汚い」とは、", key: "思われたくない" },
  { before: "できれば、いつまでも", key: "かっこいいと思われたい" },
];

/** 井上さんがお客様から実際に聞いた声（2026-12-26）。作り話を足さない。 */
const VOICES = [
  {
    title: "床屋のヘッドスパは、簡単なマッサージで終わる印象でした。ここは違った。",
    body: "東京では、カットとヘッドスパを別々の店で受けていました。群馬にもこういう店があるんだ、と通っています。",
  },
  {
    title: "無になれる時間を作る、と決めています。",
    body: "何もしていないと、ついスマホやパソコンで仕事をしてしまう。だから3週間〜1か月に一度、ここに来ます。",
  },
  {
    title: "ある程度の年齢になったら、清潔感が大切。",
    body: "不規則な仕事なので、顔と頭を定期的に整えてもらっています。",
  },
];

function Mark({ children }: { children: React.ReactNode }) {
  return (
    <strong className="bg-[linear-gradient(transparent_60%,var(--color-marker)_60%)] font-bold text-ink">
      {children}
    </strong>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded-sm bg-accent px-3 py-0.5 text-[13px] font-bold text-white">
      {children}
    </span>
  );
}

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return (
    <p className={`mb-3 text-center text-xs tracking-[0.3em] ${light ? "text-beige" : "text-brown"}`}>
      {children}
    </p>
  );
}

export default async function HeadSpaLpPage() {
  const [settings, menus] = await Promise.all([getSettings(), getMenus()]);
  const jo = menus.find((m) => m.slug === "headspa-solo-jo");
  const tsuki = menus.find((m) => m.slug === "headspa-solo-tsuki");
  const big = heavy.className;

  const lineButton = (section: string) => (
    <LineCtaLink
      href={settings.line_url}
      ctaType="line_inline"
      section={section}
      menu="head_spa"
      className="block rounded-md bg-line-green py-4 text-center text-lg font-bold text-white transition-opacity hover:opacity-85"
    >
      {settings.cta_primary_label}
    </LineCtaLink>
  );

  return (
    <div className="mx-auto w-full max-w-[600px] bg-paper text-[15px] leading-loose text-charcoal-light md:text-base">
      {/* 気持ち */}
      <section className="bg-ink text-beige">
        <p className="px-6 pt-5 text-xs tracking-wider text-greige">
          {SITE_NAME}｜前橋・男性専用
        </p>
        <Image
          src="/images/lp/tired-office.jpg"
          alt=""
          width={880}
          height={672}
          priority
          sizes="(min-width: 600px) 600px, 100vw"
          className="block w-full"
        />
        <div className="px-6 pb-14">
          <Label>責任が増えてきた、40代のあなたへ</Label>
          <h1 className={`${big} mt-4 text-[27px] leading-relaxed tracking-normal! text-paper sm:text-4xl sm:leading-relaxed`}>
            決めることは、増えた。
            <br />
            休む時間は、減った。
          </h1>
          <p className="mt-4 text-paper">経営者、管理職、現場を任されている方へ。</p>
        </div>
      </section>

      <section className="px-6 py-14">
        <h2 className="mb-4 font-sans-jp! text-xl font-bold! tracking-normal! text-ink">
          こんなこと、ありませんか。
        </h2>
        <ul>
          {WORRIES.map((w) => (
            <li key={w.key} className="flex gap-3.5 border-b border-beige py-4">
              <span aria-hidden="true" className="mt-1.5 h-5 w-5 shrink-0 rounded border-2 border-accent" />
              <span>
                {w.before}
                <span className="inline-block">
                  <Mark>{w.key}</Mark>
                </span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="bg-ink px-6 py-16 text-paper">
        <h2 className={`${big} mb-7 text-[26px] leading-relaxed tracking-normal!`}>
          疲れは、
          <br />
          <span className="text-marker">言葉に出ます。</span>
        </h2>
        <p>
          余裕がなくて、
          <br />
          家族や部下に、きつい一言。
        </p>
        <p className="mt-5">
          思ってもいないことを、
          <br />
          言ってしまう。
        </p>
        <p className="mt-5 text-beige">
          あとで、後悔する。
          <br />
          その積み重ねで失うのは、
        </p>
        <p className="mt-1 text-lg font-bold text-marker">
          時間ではなく、
          <br className="sm:hidden" />
          信頼かもしれません。
        </p>
      </section>

      {/* 理由 */}
      <section className="bg-paper-dark px-6 py-16">
        <Eyebrow>WHY</Eyebrow>
        <h2 className={`${big} mb-7 text-center text-[26px] leading-relaxed tracking-normal! text-ink`}>
          休めていないのは、
          <br />
          頭です。
        </h2>
        <p>一日中、画面を見て、判断して、人に気をつかう。</p>
        <p className="mt-4">
          立場が上がるほど、
          <br />
          <Mark>頭だけは休めなくなります。</Mark>
        </p>
        <p className="mt-4">
          この、考えつづけた頭の疲れを、
          <br />
          umbrellaでは<Mark>「脳疲労」</Mark>と呼んでいます。
        </p>
      </section>

      {/* 自分の場所を選ぶ（説明するページでよく触られていた図） */}
      <section className="px-6 py-16">
        <Eyebrow>REFLEX ZONE</Eyebrow>
        <h2 className={`${big} mb-5 text-center text-[23px] leading-relaxed tracking-normal! text-ink`}>
          あなたが気になるのは、
          <br />
          どこですか。
        </h2>
        <p className="mb-7 text-center text-sm leading-loose">
          頭の場所と体の各部がつながっている、
          <br />
          と考える「反射区」の図です。
          <br />
          お悩みを伺いながら、ゆっくりほぐします。
        </p>
        <HeadReflexZones />
        <p className="mt-4 text-center text-xs">
          ※反射区は考え方の一つです。
          <br />
          効果を保証するものではありません。
        </p>
      </section>

      {/* 約束 */}
      <section className="bg-ink pb-16 text-center text-paper">
        <Image
          src="/images/lp/items.jpg"
          alt="テーブルに置いた、スマートフォンと腕時計と眼鏡"
          width={1020}
          height={716}
          sizes="(min-width: 600px) 480px, 80vw"
          className="mx-auto block w-4/5"
        />
        <div className="px-6">
          <h2 className={`${big} text-[27px] leading-snug tracking-normal!`}>
            月に一度、
            <br />
            <span className="mr-1.5 text-[88px] leading-tight text-marker">無</span>になる
            <br />
            時間を作る。
          </h2>
          <p className="mt-7">
            50分。
            <br />
            何も考えない時間を、ご用意します。
          </p>
          <p className={`${big} mb-9 mt-7 text-xl leading-relaxed text-marker`}>
            いい判断は、
            <br />
            休んだ頭から。
          </p>
          {lineButton("lp_head_spa_promise")}
          <p className="mt-3 text-[13px] text-beige">{settings.cta_sub_label}</p>
        </div>
      </section>

      {/* 証拠 */}
      <section className="px-6 py-16">
        <Eyebrow>WHO</Eyebrow>
        <h2 className={`${big} mb-7 text-center text-[23px] leading-relaxed tracking-normal! text-ink`}>
          任せる相手は、この人です。
        </h2>
        <Image
          src="/images/owner_cutting.jpg"
          alt="お客様の髪を切る、umbrellaの井上"
          width={1536}
          height={2048}
          sizes="(min-width: 600px) 552px, 90vw"
          className="mb-5 block aspect-[4/3] w-full rounded-md object-cover object-[50%_18%]"
        />
        <div className="grid grid-cols-2 gap-3 text-center text-sm leading-relaxed">
          <div className="rounded-md border border-beige bg-white px-2 py-5">
            <p className="font-bold text-ink">理容師歴</p>
            <p>
              <span className={`${big} text-4xl leading-tight text-accent`}>28</span> 年
            </p>
          </div>
          <div className="rounded-md border border-beige bg-white px-2 py-5">
            <p className="font-bold text-ink">
              ヘッドスパニスト
              <br />
              養成講座
            </p>
            <p className={`${big} text-2xl text-accent`}>修了</p>
          </div>
        </div>
        <p className="mt-6">
          最初に、マイクロスコープで
          <br />
          <Mark>今の頭皮を一緒に見ます。</Mark>
        </p>
      </section>

      <section className="bg-paper-dark px-6 py-16">
        <Eyebrow>VOICE</Eyebrow>
        <h2 className={`${big} mb-7 text-center text-2xl leading-relaxed tracking-normal! text-ink`}>
          お客様の声
        </h2>
        <div className="space-y-4">
          {VOICES.map((v) => (
            <blockquote key={v.title} className="rounded-md border-l-4 border-accent bg-white p-5">
              <p className="mb-2 text-[17px] font-bold leading-relaxed text-ink">「{v.title}」</p>
              <p className="text-sm leading-loose">{v.body}</p>
            </blockquote>
          ))}
        </div>
        <p className="mt-4 text-[13px] text-brown">
          ※個人の感想です。うかがったお話を短くまとめています。
        </p>
      </section>

      {/* 安心・料金 */}
      <section className="px-6 py-14 text-center">
        <h2 className="mb-5 font-sans-jp! text-xl font-bold! tracking-normal! text-ink">
          初めてでも、大丈夫です。
        </h2>
        <div className="flex flex-wrap justify-center gap-2">
          <Label>男性専用</Label>
          <Label>美容の知識はいりません</Label>
          <Label>ヘッドスパだけOK</Label>
        </div>
        <p className={`${big} mt-6 text-xl text-ink`}>{settings.business_hours_weekday}</p>
        <p className="text-sm">{settings.business_hours_weekend}</p>
      </section>

      {jo && (
        <section className="bg-ink px-6 py-16 text-center text-paper">
          <Eyebrow light>PRICE</Eyebrow>
          {/* 2026-12-26 井上さん: はじめての方にこそ「浄」をすすめる。「月」は小さく添えるだけ */}
          <h2 className={`${big} mb-6 text-2xl leading-relaxed tracking-normal!`}>
            はじめてだからこそ、
            <br />
            <span className="text-marker">「浄」をおすすめします。</span>
          </h2>
          <div className="rounded-md border-2 border-marker px-4 pb-6 pt-5">
            <Label>はじめての方におすすめ</Label>
            <p className="mt-3 text-lg font-bold">ヘッドスパ「浄」 50分</p>
            <PriceLabel menu={jo} className="text-marker" amountClassName="text-5xl leading-relaxed" />
            <p className="mt-2 text-left text-sm leading-loose text-beige">
              炭酸泉に頭を浸す「頭浸浴」は、「浄」だけの工程です。
              umbrellaのヘッドスパを、まずは全部、受けてみてください。
            </p>
          </div>
          {tsuki && (
            <p className="mt-5 text-[13px] text-greige">
              お時間が限られる日は、35分の「月」もあります。
              <br />
              <PriceLabel menu={tsuki} amountClassName="text-base" />
            </p>
          )}
          <p className="mt-5 text-sm text-beige">
            カットと一緒に受けたい方も、
            <br />
            LINEでご相談ください。
          </p>
        </section>
      )}

      {/* 予約 */}
      <section className="px-6 py-16">
        <Eyebrow>RESERVE</Eyebrow>
        <h2 className={`${big} mb-9 text-center text-2xl leading-relaxed tracking-normal! text-ink`}>
          予約は、LINEで<span className="mx-1.5 text-5xl text-accent">1</span>分。
        </h2>
        <LineSteps settings={settings} section="lp_head_spa_steps" />
        <div className="mt-10">{lineButton("lp_head_spa_bottom")}</div>
        <p className="mt-3 text-center text-[13px]">{settings.cta_sub_label}</p>
      </section>

      <footer className="bg-ink px-6 py-10 text-center text-[13px] text-greige">
        <p className="text-beige">{SITE_NAME}</p>
        <p>{settings.address}</p>
        <p>{settings.closed_days}・完全予約制</p>
      </footer>
    </div>
  );
}
