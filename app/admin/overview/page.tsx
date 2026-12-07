import Link from "next/link";
import { Badge, Card } from "@/components/admin/board";

// HP一本化後の集客の全体像（図解）。状況の欄は手で更新する（作った処理が増えたらここを直す）。

function Box({
  title,
  tag,
  children,
}: {
  title: string;
  tag?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-sm border border-beige bg-white p-3.5">
      <p className="mb-1 flex flex-wrap items-center gap-2 text-[13px] font-medium text-ink">
        {title}
        {tag}
      </p>
      <div className="text-[12px] leading-relaxed text-charcoal">{children}</div>
    </div>
  );
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p className="mt-1 text-[11px] text-greige">{children}</p>;
}

function Down() {
  return <p className="py-1 text-center text-[16px] leading-none text-brown">▼</p>;
}

function Right() {
  return (
    <span className="hidden self-center text-[16px] text-brown lg:block">▶</span>
  );
}

const STATUS: { item: string; tone: "ok" | "warn" | "bad"; label: string; note: string }[] = [
  { item: "メモの取り込み（#今日の店 → owner_notes）", tone: "ok", label: "稼働中", note: "毎朝5:25" },
  { item: "Instagram の画像づくりと承認", tone: "ok", label: "できている", note: "投稿は手動（段階1）" },
  { item: "メモ → GBP・Instagram に広げる処理", tone: "warn", label: "DB反映済み・試運転待ち", note: "0045適用済み（2026-11-22）。新しいメモで試す" },
  { item: "広げる処理の毎日の定期実行", tone: "bad", label: "未登録", note: "試運転のあとに登録" },
  { item: "サーチコンソールの語をネタ選びに使う", tone: "bad", label: "未接続", note: "必要なら追加" },
  { item: "Instagram の API 自動投稿・計測の自動化", tone: "bad", label: "先の段階", note: "手動が4週続いてから" },
];

export default function OverviewPage() {
  return (
    <div className="space-y-6">
      <div className="border-b border-beige pb-4">
        <p className="mb-1 text-[10px] tracking-[0.2em] text-greige">OVERVIEW</p>
        <h1 className="font-serif-jp text-[20px] tracking-wide text-ink">
          集客の全体像
        </h1>
        <p className="mt-1 text-[12.5px] text-charcoal-light">
          ホットペッパーをやめて、公式サイトと公式LINEに一本化する。流入の柱はSNSではなく Google（検索とマップ）に置く。
        </p>
      </div>

      <div className="rounded-sm bg-ink px-5 py-4 text-center text-paper">
        <p className="text-[14px] tracking-wide">
          ゴール：前橋・群馬の35〜50代男性の「新規予約」
        </p>
        <p className="mt-1 text-[11px] text-greige">
          導線は 検索・マップ → 公式サイト → 公式LINE（line_click が最重要の数字）
        </p>
      </div>

      <Card eyebrow="1" title="流入の入口（人が見つける場所）">
        <div className="grid gap-3 md:grid-cols-3">
          <Box title="Google マップ（GBP）" tag={<Badge tone="warn">最優先</Badge>}>
            店探しの入口。写真・週1〜2回の「最新情報」・口コミ返信を続ける。
            <Hint>
              実績は <Link href="/admin/gbp" className="underline underline-offset-4">GBP</Link> に手入力
            </Hint>
          </Box>
          <Box title="Google 検索 → サイト" tag={<Badge tone="ok">整備済み</Badge>}>
            「前橋 メンズカット」などで見つかるページ。
            <ul className="mt-1 list-disc pl-4">
              <li>メニュー別ページ（8ページ。増えるのはここまで）</li>
              <li>ブログ（Threadsで反応が良かったテーマだけ）</li>
            </ul>
          </Box>
          <Box title="SNS は名刺代わり">
            検索して来た人が雰囲気を確かめる場所。伸ばす対象にしない。
            <ul className="mt-1 list-disc pl-4">
              <li>Instagram：店舗アカウント1本</li>
              <li>Threads：井上さん個人のまま</li>
            </ul>
          </Box>
        </div>
      </Card>

      <Card eyebrow="2" title="ネタを作る流れ（今日の出来事を広げる）">
        <div className="flex flex-col gap-2 lg:flex-row">
          <div className="flex-1">
            <Box title="井上さんがメモ">
              Discord「#今日の店」に2〜3行。写真があれば添付。
              <Hint>写真はお客様が写らないもの</Hint>
            </Box>
          </div>
          <Right />
          <div className="flex-1">
            <Box title="取り込み">
              毎朝5:25に取り込み。
              <Hint>写真は Storage に保存</Hint>
            </Box>
          </div>
          <Right />
          <div className="flex-1">
            <Box title="広げる" tag={<Badge tone="warn">新規</Badge>}>
              owner-share 手順書。
              <Hint>出せない内容は見送り。メモに無い事実は足さない</Hint>
            </Box>
          </div>
          <Right />
          <div className="flex-1">
            <Box title="文面チェック">
              禁止表現・個室・価格・他店の話を機械で確認。
              <Hint>1つでもNGなら登録しない</Hint>
            </Box>
          </div>
        </div>
        <Down />
        <div className="grid gap-3 md:grid-cols-3">
          <Box title="GBP「最新情報」">
            80〜400字＋写真（任意）。
            <Hint>承認後、井上さんがGBPに貼る</Hint>
          </Box>
          <Box title="Instagram">
            写真カード、または文字カード（墨色の背景に1フレーズ）。
            <Hint>週2〜3本まで。承認後アプリから投稿</Hint>
          </Box>
          <Box title="Threads">
            既存の流れ（種ネタ化 → 検証 → 投稿）。
            <Hint>メモ由来は承認が必須</Hint>
          </Box>
        </div>
        <Down />
        <div className="grid gap-3 md:grid-cols-2">
          <Box title="承認">
            Discord のボタン、または{" "}
            <Link href="/admin/approvals" className="underline underline-offset-4">承認</Link> 画面。
            <Hint>写真にお客様が写っていないか人が確認</Hint>
          </Box>
          <Box title="井上さんが投稿">
            自動投稿はしない。
            <Hint>Instagram は「投稿済み」ボタンで記録</Hint>
          </Box>
        </div>
        <p className="mt-3 text-[11.5px] text-greige">
          サイトのページにはしない：2〜3行の薄いページが増えると、検索の評価を下げるおそれがあるため。
        </p>
      </Card>

      <Card eyebrow="3" title="検索語からのネタ（別ルート）">
        <div className="grid gap-3 md:grid-cols-2">
          <Box title="サーチコンソール → ブログ・メニューページ">
            「何を探されているか」を見て、記事や既存ページの題材にする。
            <Hint>
              今の自動処理には未接続。検索語の一覧は <Link href="/admin/seo" className="underline underline-offset-4">SEO</Link> で見られる
            </Hint>
          </Box>
          <Box title="使い分け">
            <ul className="list-disc pl-4">
              <li>検索語 → 悩みの言葉・ブログの題材</li>
              <li>メモ → 今日の出来事（GBP・Instagram）</li>
              <li>近い悩みのメモを優先して広げることは可能</li>
            </ul>
          </Box>
        </div>
      </Card>

      <Card eyebrow="4" title="測る">
        <div className="grid gap-3 md:grid-cols-3">
          <Box title="GA4：line_click">
            流入元別・ページ別。最重要KPI。毎朝4:30に取り込み。
            <Hint>
              <Link href="/admin/ga4" className="underline underline-offset-4">GA4</Link>
            </Hint>
          </Box>
          <Box title="GBP の月次実績">閲覧・ルート検索・サイトクリック（手入力）。</Box>
          <Box title="Instagram の流入">
            プロフィールのリンクを UTM 付きにして GA4 で追う。
          </Box>
        </div>
      </Card>

      <Card eyebrow="5" title="ホットペッパーをやめる前にやること">
        <ul className="divide-y divide-beige/60 text-[12.5px]">
          {[
            ["既存のお客様を公式LINEへ案内（来店時に「次回からLINEで」）", "やめたあとの再来店の入口を確保する"],
            ["Googleの口コミをお願いする", "HPBの口コミは持ち出せない。先に集めておく"],
            ["HPB経由の新規が月に何人かを確認（KPI → HPB）", "HPで埋めるべき穴の大きさがわかる"],
            ["InstagramプロフィールのHPBリンクを外す時期を決める", "10月に「残す」と決めた判断を切り替えるため"],
          ].map(([todo, why]) => (
            <li key={todo} className="flex flex-col gap-0.5 py-2 sm:flex-row sm:gap-4">
              <span className="text-charcoal sm:w-1/2">{todo}</span>
              <span className="text-greige sm:w-1/2">{why}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card eyebrow="6" title="今の状況">
        <ul className="divide-y divide-beige/60 text-[12.5px]">
          {STATUS.map((s) => (
            <li key={s.item} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2">
              <span className="w-full text-charcoal sm:w-auto sm:flex-1">{s.item}</span>
              <Badge tone={s.tone}>{s.label}</Badge>
              <span className="text-[11px] text-greige">{s.note}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
