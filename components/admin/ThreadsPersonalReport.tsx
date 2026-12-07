// /admin/threads の本体。個人Threadsのインサイト（lib/admin/threads-personal.ts）を章立てで見せる。
import Link from "next/link";
import { Card } from "@/components/admin/board";
import { THEME_LABEL, type Group, type PersonalReport } from "@/lib/admin/threads-personal";

const n = (v: number) => v.toLocaleString("ja-JP");
const md = (s: string) => `${Number(s.slice(0, 2))}/${Number(s.slice(3, 5))}`;
const postUrl = (account: string, code: string) => `https://www.threads.com/@${account}/post/${code}`;

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-sm border border-beige bg-white px-4 py-3">
      <div className="text-[12px] tracking-wide text-charcoal-light">{label}</div>
      <div className="mt-1.5 font-serif-jp text-[28px] leading-none tabular-nums text-ink">{value}</div>
      {sub && <div className="mt-1.5 text-[11px] text-greige">{sub}</div>}
    </div>
  );
}

function Box({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-sm border border-beige bg-white px-4 py-3">
      <h3 className="mb-2 text-[12.5px] tracking-wide text-ink">{title}</h3>
      {children}
    </div>
  );
}

/** 横棒。1系列なので色は1色、値は右に文字で出す */
function HBars({ rows, unit = "", wide = false }: { rows: [string, number][]; unit?: string; wide?: boolean }) {
  const max = Math.max(1, ...rows.map(([, v]) => v));
  return (
    <ul className="space-y-1.5">
      {rows.map(([label, v]) => (
        <li
          key={label}
          title={`${label}: ${n(v)}${unit}`}
          className={`grid items-center gap-2 text-[12px] ${wide ? "grid-cols-[minmax(0,1.6fr)_1fr_64px]" : "grid-cols-[88px_1fr_52px]"}`}
        >
          <span className="truncate text-charcoal">{label}</span>
          <span className="h-2.5">
            <span className="block h-full rounded-r-[4px] bg-brown" style={{ width: `${(v / max) * 100}%` }} />
          </span>
          <span className="text-right tabular-nums text-charcoal-light">
            {n(v)}
            {unit}
          </span>
        </li>
      ))}
    </ul>
  );
}

function DailyChart({ days }: { days: PersonalReport["days"] }) {
  const max = Math.max(1, ...days.map((d) => d.views));
  return (
    <figure>
      <div className="mb-1 text-[10.5px] tabular-nums text-greige">最大 {n(max)}回</div>
      <div className="flex h-[150px] items-end gap-[2px] border-b border-beige" role="img" aria-label="投稿した日ごとの閲覧">
        {days.map((d) => (
          <div key={d.day} className="group flex h-full flex-1 items-end" title={`${md(d.day)}　閲覧${n(d.views)}・投稿${d.posts}本`}>
            <div
              className="w-full rounded-t-[3px] bg-brown group-hover:opacity-70"
              style={{ height: `${d.views === 0 ? 0 : Math.max(1.5, (d.views / max) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1 flex gap-[2px] text-center text-[10px] tabular-nums text-greige">
        {days.map((d) => (
          <span key={d.day} className="flex-1">
            {d.posts}
          </span>
        ))}
      </div>
      <div className="mt-0.5 flex justify-between text-[10.5px] tabular-nums text-greige">
        <span>{md(days[0].day)}</span>
        <span>{md(days[Math.floor(days.length / 2)].day)}</span>
        <span>{md(days[days.length - 1].day)}</span>
      </div>
      <figcaption className="mt-2 text-[11px] leading-relaxed text-greige">
        棒＝その日に出した投稿が、取得日までに集めた閲覧の合計（その日の閲覧数ではありません）。下の数字は投稿数。
      </figcaption>
    </figure>
  );
}

function GroupTable({ rows }: { rows: Group[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-[12px]">
        <thead>
          <tr className="border-b border-beige text-[10.5px] text-greige">
            <th className="py-1.5 pr-2 font-semibold">分け方</th>
            <th className="py-1.5 pr-2 text-right font-semibold">本数</th>
            <th className="py-1.5 pr-2 text-right font-semibold">閲覧の中央値</th>
            <th className="py-1.5 pr-2 text-right font-semibold">閲覧の合計</th>
            <th className="py-1.5 text-right font-semibold">反応/1000回</th>
          </tr>
        </thead>
        <tbody className="tabular-nums">
          {rows.map((g) => (
            <tr key={g.label} className="border-b border-beige/60 last:border-b-0">
              <td className="py-1.5 pr-2 text-charcoal">{g.label}</td>
              <td className="py-1.5 pr-2 text-right">{g.count}</td>
              <td className="py-1.5 pr-2 text-right">{n(g.medianViews)}</td>
              <td className="py-1.5 pr-2 text-right">{n(g.totalViews)}</td>
              <td className="py-1.5 text-right">{g.reactionsPer1k === null ? "—" : g.reactionsPer1k.toFixed(1)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function ThreadsPersonalReport({ r }: { r: PersonalReport }) {
  const s = r.snapshot;
  const o = s.overview;
  const top = r.posts[0];
  const detailed = r.posts.filter((p) => p.detail);
  const nonFollowerPct = (o.nonFollowerViewers / (o.nonFollowerViewers + o.followerViewers)) * 100;
  const who = [
    { key: "viewers", title: "見た人", a: s.audience.viewers },
    { key: "followers", title: "フォロワー", a: s.audience.followers },
  ];

  return (
    <>
      <Card eyebrow="個人 / 00 / OVERVIEW" title="全体の数字" aside={`${s.periodFrom}〜${s.periodTo}（30日）・${s.capturedOn} 取得`}>
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-3">
          <Tile label="閲覧" value={n(o.views)} sub={`前の30日比 +${n(o.viewsChangePct)}%`} />
          <Tile label="見た人" value={n(o.viewers)} sub={`前の30日比 +${n(o.viewersChangePct)}%`} />
          <Tile label="反応（いいね・返信など）" value={n(o.interactions)} sub={`閲覧1,000回あたり${((o.interactions / o.views) * 1000).toFixed(1)}件`} />
          <Tile label="フォロワー" value={`${n(o.followers)}人`} sub={`30日で +${o.netFollowers}人`} />
          <Tile label="フォロワー以外の割合" value={`${nonFollowerPct.toFixed(1)}%`} sub={`フォロワーで見た人 ${o.followerViewers}人`} />
          <Tile label="投稿" value={`${r.days.reduce((a, d) => a + d.posts, 0)}本`} sub={`投稿した日 ${r.days.filter((d) => d.posts > 0).length}/${r.days.length}日`} />
        </div>
        <div className="mt-5">
          <DailyChart days={r.days} />
        </div>
        <div className="mt-5 grid gap-3 lg:grid-cols-3">
          <Box title="平均と中央値（1本あたりの閲覧）">
            <HBars rows={[["平均", r.average], ["中央値", r.median]]} unit="回" />
            <p className="mt-2 text-[11.5px] leading-relaxed text-charcoal-light">
              上位3本で期間内の投稿の閲覧の{r.top3Share}%。ふだんの1本の目安は中央値です。
            </p>
          </Box>
          <Box title="いちばん読まれた投稿">
            <p className="text-[11.5px] text-greige">{md(top.at)}・{THEME_LABEL[top.theme]}</p>
            <a href={postUrl(s.account, top.code)} target="_blank" rel="noreferrer" className="mt-1 block text-[12.5px] text-ink underline underline-offset-4">
              {top.head}…
            </a>
            <p className="mt-2 font-serif-jp text-[24px] tabular-nums text-ink">{n(top.views)}<span className="ml-1 text-[12px] text-greige">閲覧</span></p>
            {top.detail && (
              <p className="text-[11.5px] text-charcoal-light">
                プロフィールを開いた{n(top.detail.profile)}人・フォロー{top.detail.follows}人・{top.detail.sources}
              </p>
            )}
          </Box>
          <Box title="データの確かさ">
            <ul className="list-disc space-y-1 pl-4 text-[12px] leading-relaxed text-charcoal">
              <li>Threadsのインサイト画面の数字を読み取ったもの（自動更新ではありません）</li>
              <li>投稿ごとの閲覧は一覧の値。1万以上は「1.6万」のように丸められます</li>
              <li>プロフィール・フォローは閲覧上位{detailed.length}本だけ</li>
              <li>テーマ分けは手作業の分類です</li>
              <li>全体の閲覧には、期間より前の投稿の分も含まれます</li>
            </ul>
          </Box>
        </div>
      </Card>

      <Card eyebrow="個人 / 01 / FUNNEL" title="読まれた → プロフィール → フォロー">
        {(() => {
          const views = detailed.reduce((a, p) => a + p.views, 0);
          const viewers = detailed.reduce((a, p) => a + p.detail!.viewers, 0);
          const profile = detailed.reduce((a, p) => a + p.detail!.profile, 0);
          const follows = detailed.reduce((a, p) => a + p.detail!.follows, 0);
          const steps = [
            { label: "閲覧", v: views, note: `閲覧上位${detailed.length}本の合計` },
            { label: "見た人", v: viewers, note: `1人あたり${(views / viewers).toFixed(1)}回` },
            { label: "プロフィールを開いた", v: profile, note: `見た人の${((profile / viewers) * 100).toFixed(1)}%` },
            { label: "フォロー", v: follows, note: `プロフィールの${((follows / profile) * 100).toFixed(1)}%` },
          ];
          return (
            <>
              <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                {steps.map((x) => (
                  <Tile key={x.label} label={x.label} value={n(x.v)} sub={x.note} />
                ))}
              </div>
              <p className="mt-3 text-[11.5px] leading-relaxed text-greige">
                この先（サイト → 公式LINE）はThreadsの画面では分かりません。<Link href="/admin/ga4" className="underline underline-offset-4">GA4</Link> の流入元 threads で見ます。
              </p>
            </>
          );
        })()}
      </Card>

      <Card eyebrow="個人 / 02 / AUDIENCE" title="誰に届いているか">
        <div className="space-y-4">
          {who.map((w) => (
            <section key={w.key}>
              <h3 className="mb-2 text-[13px] tracking-wide text-ink">{w.title}</h3>
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                <Box title="年齢"><HBars rows={w.a.age} unit="%" /></Box>
                <Box title="性別"><HBars rows={w.a.gender} unit="%" /></Box>
                <Box title="地域（上位5）"><HBars rows={w.a.city} unit="%" /></Box>
                <Box title="興味・関心（人数）"><HBars rows={w.a.interests} wide /></Box>
              </div>
            </section>
          ))}
          <Box title="見られている時間の上位（見た人・日本時間）">
            <HBars rows={s.activeTimes.map((t) => [t.label, t.viewers])} unit="人" wide />
          </Box>
        </div>
      </Card>

      <Card eyebrow="個人 / 03 / POSTS" title="投稿ごとの成績">
        <div className="grid gap-3 xl:grid-cols-2">
          <Box title="閲覧の多い順（上位10本）">
            <HBars rows={r.posts.slice(0, 10).map((p) => [`${md(p.at)} ${p.head}`, p.views])} wide />
          </Box>
          <div className="space-y-3">
            <Box title="テーマ別"><GroupTable rows={r.byTheme} /></Box>
            <Box title="投稿した時間帯別"><GroupTable rows={r.byTime} /></Box>
            <p className="text-[11px] leading-relaxed text-greige">時間帯の差には内容の差が混ざっています。仮説として見てください。</p>
          </div>
        </div>
        <details className="mt-3 rounded-sm border border-beige bg-white px-4 py-3">
          <summary className="cursor-pointer text-[12.5px] text-ink">取り込んだ{r.posts.length}本すべての表</summary>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-[12px]">
              <thead>
                <tr className="border-b border-beige text-[10.5px] text-greige">
                  {["投稿日時", "投稿", "テーマ", "閲覧", "いいね", "返信", "再投稿", "プロフィール", "フォロー"].map((h) => (
                    <th key={h} className="py-1.5 pr-2 font-semibold">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {[...r.posts].sort((a, b) => b.at.localeCompare(a.at)).map((p) => (
                  <tr key={p.code} className="border-b border-beige/60 last:border-b-0">
                    <td className="whitespace-nowrap py-1.5 pr-2">{md(p.at)} {p.at.slice(6)}</td>
                    <td className="py-1.5 pr-2">
                      <a href={postUrl(s.account, p.code)} target="_blank" rel="noreferrer" className="hover:underline">{p.head}</a>
                    </td>
                    <td className="py-1.5 pr-2 text-greige">{THEME_LABEL[p.theme].split("（")[0]}</td>
                    <td className="py-1.5 pr-2">{n(p.views)}</td>
                    <td className="py-1.5 pr-2">{p.likes}</td>
                    <td className="py-1.5 pr-2">{p.replies}</td>
                    <td className="py-1.5 pr-2">{p.reposts}</td>
                    <td className="py-1.5 pr-2">{p.detail ? p.detail.profile : "—"}</td>
                    <td className="py-1.5">{p.detail ? p.detail.follows : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </Card>

      <Card eyebrow="個人 / 04 / INSIGHT & ACTION" title="わかったことと、次にやること">
        <div className="grid gap-3 lg:grid-cols-2">
          {[
            { title: "わかったこと", items: s.findings },
            { title: "次にやること", items: s.actions },
          ].map((c) => (
            <Box key={c.title} title={c.title}>
              <ol className="space-y-3">
                {c.items.map((x, i) => (
                  <li key={x.title} className="border-l-2 border-beige pl-3">
                    <p className="text-[12.5px] text-ink">{i + 1}. {x.title}</p>
                    <p className="mt-0.5 text-[12px] leading-relaxed text-charcoal-light">{x.body}</p>
                  </li>
                ))}
              </ol>
            </Box>
          ))}
        </div>
      </Card>
    </>
  );
}
