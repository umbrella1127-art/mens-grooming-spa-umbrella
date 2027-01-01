// 自律改善（スライドS09）の承認と経過。
// 井上さんが読むのは「何を直すか・いま困っていること・直すとどうなるか」だけ（2027-01-01 指示：専門用語だと判断できない）。
// ファイル名・差分・安全ゲートの判定は「くわしい中身」に畳み、読まなくても決められるようにする。
import { decideImprovement } from "@/app/admin/actions/improvements";
import { Badge, Card, Empty } from "@/components/admin/board";
import type { Tone } from "@/lib/admin/board";
import { CHANGE_STATUS_LABEL, type ChangeStatus, type ImprovementChange } from "@/lib/admin/improvements";

const TONE: Record<ChangeStatus, Tone> = {
  drafted: "info",
  awaiting_approval: "warn",
  approved: "info",
  applied: "info",
  kept: "ok",
  reverted: "warn",
  rejected: "info",
  stale: "warn",
  failed: "bad",
};

const GATE_LABEL = { auto: "自動でよい範囲", approval: "承認が必要な範囲", forbidden: "禁止" } as const;

function DiffView({ diff }: { diff: string }) {
  return (
    <div className="max-h-[320px] overflow-auto rounded-sm border border-beige bg-white">
      <pre className="p-3 text-[11px] leading-relaxed">
        {diff.split("\n").map((line, i) => (
          <span
            key={i}
            className={`block whitespace-pre ${
              line.startsWith("+") && !line.startsWith("+++")
                ? "bg-[#e6ede7] text-[#2f5a3c]"
                : line.startsWith("-") && !line.startsWith("---")
                  ? "bg-[#f3ddd7] text-[#7a3020]"
                  : "text-charcoal-light"
            }`}
          >
            {line || " "}
          </span>
        ))}
      </pre>
    </div>
  );
}

/** 技術的な中身。読まなくても決められるので、いつも閉じておく。 */
function Details({ c }: { c: ImprovementChange }) {
  return (
    <details>
      <summary className="cursor-pointer text-[11.5px] text-greige">くわしい中身を見る（読まなくても大丈夫です）</summary>
      <div className="mt-2 space-y-2">
        <dl className="grid gap-x-4 gap-y-1 text-[12px] text-charcoal-light sm:grid-cols-[auto_1fr]">
          <dt className="text-greige">番号</dt>
          <dd>
            {c.id}（{GATE_LABEL[c.gate]}）
          </dd>
          {c.plain && (
            <>
              <dt className="text-greige">担当の言葉での説明</dt>
              <dd>{c.summary}</dd>
            </>
          )}
          {c.proposal && (
            <>
              <dt className="text-greige">もとの改善案</dt>
              <dd>{c.proposal}</dd>
            </>
          )}
          <dt className="text-greige">直すファイル</dt>
          <dd className="break-all">{c.files.join("、")}</dd>
          <dt className="text-greige">効果の測り方</dt>
          <dd>{c.watch}</dd>
        </dl>
        <ul className="text-[11.5px] text-charcoal-light">
          {c.gateReasons.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        {c.diff.trim() && <DiffView diff={c.diff} />}
      </div>
    </details>
  );
}

function Explain({ c }: { c: ImprovementChange }) {
  if (!c.plain) {
    return <p className="text-[12px] text-charcoal-light">（やさしい説明がまだ付いていない案です）</p>;
  }
  return (
    <dl className="grid gap-x-4 gap-y-1.5 text-[13px] leading-relaxed text-charcoal sm:grid-cols-[7.5em_1fr]">
      {c.plain.why && (
        <>
          <dt className="text-[12px] text-greige">いま困っていること</dt>
          <dd>{c.plain.why}</dd>
        </>
      )}
      {c.plain.after && (
        <>
          <dt className="text-[12px] text-greige">直すとどうなる</dt>
          <dd>{c.plain.after}</dd>
        </>
      )}
      {c.plain.todo && (
        <>
          <dt className="text-[12px] font-medium text-[#7a3020]">気をつけること</dt>
          <dd className="font-medium text-[#7a3020]">{c.plain.todo}</dd>
        </>
      )}
    </dl>
  );
}

function WaitingItem({ c }: { c: ImprovementChange }) {
  return (
    <li className="space-y-3 border-b border-beige/60 py-5 last:border-b-0">
      <div className="space-y-1.5">
        <Badge>{c.docsOnly ? "担当への指示書を少し書き足す" : "プログラムを少し直す"}</Badge>
        <h3 className="text-[15px] font-medium leading-snug text-ink">{c.plain?.title ?? c.summary}</h3>
      </div>
      <Explain c={c} />
      <form action={decideImprovement} className="flex flex-wrap items-center gap-2">
        <input type="hidden" name="id" value={c.id} />
        <button type="submit" name="decision" value="approved" className="rounded-sm bg-ink px-5 py-2 text-[13px] text-white">
          OK（直してよい）
        </button>
        <button
          type="submit"
          name="decision"
          value="rejected"
          className="rounded-sm border border-beige px-5 py-2 text-[13px] text-charcoal-light hover:bg-paper-dark"
        >
          やめておく
        </button>
        <input
          id={`improve-note-${c.id}`}
          name="note"
          maxLength={200}
          placeholder="ひとことメモ（書かなくても大丈夫）"
          aria-label="ひとことメモ"
          className="min-w-0 flex-1 rounded-sm border border-beige px-2 py-2 text-[12px]"
        />
      </form>
      <Details c={c} />
    </li>
  );
}

function PastItem({ c }: { c: ImprovementChange }) {
  return (
    <li className="space-y-1.5 border-b border-beige/60 py-3 last:border-b-0">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tone={TONE[c.status]}>{CHANGE_STATUS_LABEL[c.status]}</Badge>
        <span className="text-[13px] text-ink">{c.plain?.title ?? c.summary}</span>
      </div>
      {c.status === "applied" && c.verifyAfter && (
        <p className="text-[12px] text-charcoal-light">{c.verifyAfter} に、良くなったかを自動で確かめます。</p>
      )}
      {c.status === "rejected" && c.gate === "forbidden" ? (
        <p className="text-[12px] text-charcoal-light">
          自動では直してはいけない場所だったので、自動で見送りました。何もしなくて大丈夫です。
        </p>
      ) : (
        c.note && <p className="text-[12px] text-charcoal-light">メモ: {c.note}</p>
      )}
      <Details c={c} />
    </li>
  );
}

export default function ImprovementChanges({
  data,
}: {
  data: { available: boolean; changes: ImprovementChange[] };
}) {
  const waiting = data.changes.filter((c) => c.status === "awaiting_approval");
  const past = data.changes.filter((c) => c.status !== "awaiting_approval");
  return (
    <div id="improve">
      <Card eyebrow="裏方の手直し" title="仕組みの手直し" aside={waiting.length ? `OK待ち ${waiting.length}件` : undefined}>
        <div className="mb-3 space-y-1.5 rounded-sm bg-paper-dark px-4 py-3 text-[13px] leading-relaxed text-charcoal">
          <p>
            毎日の自動作業（裏方）を、少しずつ良くするための手直しの案です。
            <strong className="font-medium text-ink">ホームページやお客様に見えるところは、何も変わりません。</strong>
          </p>
          <p>
            「OK」を押すと、次の朝までに直します。7日後に自動で確かめて、
            <strong className="font-medium text-ink">良くなっていなければ自動で元に戻します。</strong>
          </p>
          <p>よく分からない案は、OKにしておいて大丈夫です。赤い字で「気をつけること」がある案だけ、そこを読んでから決めてください。</p>
        </div>
        {!data.available ? (
          <Empty>手直しの記録が読めませんでした。Claudeに「仕組みの手直しの画面が出ない」と伝えてください。</Empty>
        ) : data.changes.length === 0 ? (
          <Empty>いま、手直しの案はありません。</Empty>
        ) : (
          <>
            {waiting.length === 0 ? (
              <Empty>いま、OK待ちの案はありません。</Empty>
            ) : (
              <ul>
                {waiting.map((c) => (
                  <WaitingItem key={c.id} c={c} />
                ))}
              </ul>
            )}
            {past.length > 0 && (
              <details className="mt-4 border-t border-beige pt-3">
                <summary className="cursor-pointer text-[12.5px] text-charcoal-light">
                  これまでに決めた分を見る（{past.length}件）
                </summary>
                <ul>
                  {past.map((c) => (
                    <PastItem key={c.id} c={c} />
                  ))}
                </ul>
              </details>
            )}
          </>
        )}
      </Card>
    </div>
  );
}
