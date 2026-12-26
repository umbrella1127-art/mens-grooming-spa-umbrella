import Image from "next/image";
import LineCtaLink from "@/components/analytics/LineCtaLink";
import type { Settings } from "@/lib/types";

function Step({ n, title, children }: { n: number; title: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex gap-3.5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent text-base font-bold text-white">
        {n}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="mb-2.5 pt-1 font-sans-jp! text-base font-bold! leading-relaxed tracking-normal! text-ink">
          {title}
        </h3>
        {children}
      </div>
    </li>
  );
}

const pill = "rounded-full border border-greige bg-white px-3 py-0.5";
const pillOn = "rounded-full border border-ink bg-ink px-3 py-0.5 text-white";

/**
 * LINEでの予約の手順（画像つき）。公式LINEのメニュー（緑のボタン→1分で入力）に合わせている。
 * メニューの画像や /line/reserve の流れを変えたら、ここも直す。
 */
export default function LineSteps({
  settings,
  section,
  menu = "head_spa",
}: {
  settings: Settings;
  section: string;
  menu?: string;
}) {
  return (
    <ol className="space-y-8">
      <Step n={1} title="LINEで友だち追加">
        <LineCtaLink
          href={settings.line_url}
          ctaType="line_inline"
          section={section}
          menu={menu}
          className="block rounded-md bg-line-green py-3.5 text-center text-base font-bold text-white transition-opacity hover:opacity-85"
        >
          {settings.cta_primary_label}
        </LineCtaLink>
      </Step>
      <Step n={2} title="下のメニューの、緑のボタンを押す">
        <div className="relative overflow-hidden rounded-lg border border-beige">
          <Image
            src="/images/lp/line-menu.jpg"
            alt="umbrellaの公式LINEのメニュー。左上の緑のボタンが「LINEでご予約・ご相談」"
            width={1200}
            height={810}
            sizes="(min-width: 640px) 480px, 80vw"
            className="block w-full"
          />
          <span
            aria-hidden="true"
            className="absolute left-[0.5%] top-[0.8%] h-[49%] w-[33%] rounded-md border-4 border-[#ffd400]"
          />
        </div>
      </Step>
      <Step n={3} title="メニューと、希望の日にちを選ぶ">
        <div className="space-y-2.5 rounded-lg border border-beige bg-paper p-3.5 text-[13px]" aria-hidden="true">
          <div className="flex flex-wrap gap-1.5">
            <span className={pill}>カット</span>
            <span className={pill}>シェービング</span>
            <span className={pillOn}>ヘッドスパ「浄」50分</span>
          </div>
          <div className="flex flex-wrap gap-1.5 border-t border-beige pt-2.5">
            <span className={pill}>午後</span>
            <span className={pill}>夕方</span>
            <span className={pillOn}>夜</span>
          </div>
        </div>
      </Step>
      <Step n={4} title="「この内容で送る」を押して、送信">
        <p className="text-sm leading-loose">空きを確認して、LINEでご連絡します。</p>
      </Step>
    </ol>
  );
}
