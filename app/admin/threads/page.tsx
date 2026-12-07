import Link from "next/link";
import { Empty } from "@/components/admin/board";
import ThreadsAccount from "@/components/admin/ThreadsAccount";
import ThreadsAccountSwitch, { THREADS_ACCOUNTS } from "@/components/admin/ThreadsAccountSwitch";
import ThreadsPersonalReport from "@/components/admin/ThreadsPersonalReport";
import { getThreadsAccountData } from "@/lib/admin/threads-account";
import { getPersonalThreads } from "@/lib/admin/threads-personal";

async function StoreView() {
  const account = await getThreadsAccountData();
  return (
    <>
      <p className="text-[12.5px] leading-relaxed text-charcoal-light">
        ここはお店のアカウントの数字だけです（個人アカウントの数字は含みません）。投稿の記録や担当の動きは{" "}
        <Link href="/admin/kpi/threads" className="underline underline-offset-4">KPI → Threads</Link>。
      </p>
      <ThreadsAccount d={account} />
    </>
  );
}

async function PersonalView({ month }: { month?: string }) {
  const { months, report } = await getPersonalThreads(month);
  return (
    <>
      <p className="text-[12.5px] leading-relaxed text-charcoal-light">
        ここは井上さん個人のアカウントの数字だけです（お店のアカウントの数字は含みません）。更新するときは Claude に「個人のThreadsの数字を記録して」と頼みます。
      </p>
      {months.length > 1 && (
        <nav className="flex flex-wrap gap-1" aria-label="月を選ぶ">
          {months.map((m) => (
            <Link
              key={m}
              href={`/admin/threads?month=${m}`}
              className={`rounded-sm px-3 py-1 text-[12px] ${m === report?.snapshot.month ? "bg-brown text-paper" : "border border-beige text-charcoal"}`}
            >
              {Number(m.slice(5))}月
            </Link>
          ))}
        </nav>
      )}
      {report ? <ThreadsPersonalReport r={report} /> : <Empty>まだデータがありません。scripts/threads/personal_snapshot.py で取り込むと表示されます。</Empty>}
    </>
  );
}

export default async function ThreadsPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string; account?: string }>;
}) {
  const { month, account } = await searchParams;
  const current = account === "store" ? "store" : "personal";
  const a = THREADS_ACCOUNTS[current];

  return (
    <div className="space-y-6">
      <div className="border-b border-beige pb-4">
        <p className="mb-1 text-[10px] tracking-[0.2em] text-greige">THREADS</p>
        <h1 className="font-serif-jp text-[20px] tracking-wide text-ink">
          Threads分析：{a.title} {a.handle}
        </h1>
      </div>
      <ThreadsAccountSwitch current={current} />
      {current === "store" ? <StoreView /> : <PersonalView month={month} />}
    </div>
  );
}
