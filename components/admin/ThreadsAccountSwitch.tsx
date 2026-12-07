// /admin/threads の上部。個人アカウントとお店のアカウントは数字の出どころが違うので、混ぜずに切り替えて見せる。
import Link from "next/link";

export const THREADS_ACCOUNTS = {
  personal: {
    kind: "個人",
    title: "個人アカウント（井上さん）",
    handle: "@takashi_inouee",
    note: "手で投稿・数字は手で記録",
  },
  store: {
    kind: "お店",
    title: "お店のアカウント",
    handle: "@umbrella_men_salon",
    note: "数字は毎朝5:50に自動取込・自動投稿は停止中",
  },
} as const;
export type ThreadsAccountKey = keyof typeof THREADS_ACCOUNTS;

export default function ThreadsAccountSwitch({ current }: { current: ThreadsAccountKey }) {
  return (
    <nav className="grid gap-2 sm:grid-cols-2" aria-label="Threadsのアカウントを選ぶ">
      {(Object.keys(THREADS_ACCOUNTS) as ThreadsAccountKey[]).map((key) => {
        const a = THREADS_ACCOUNTS[key];
        const active = key === current;
        return (
          <Link
            key={key}
            href={key === "personal" ? "/admin/threads" : "/admin/threads?account=store"}
            aria-current={active ? "page" : undefined}
            className={`block rounded-sm border-2 px-4 py-3 transition-colors ${
              active ? "border-brown bg-brown text-paper" : "border-beige bg-white text-charcoal hover:border-greige"
            }`}
          >
            <span className="flex flex-wrap items-center gap-2">
              <span
                className={`rounded-sm px-2 py-0.5 text-[11px] tracking-wide ${active ? "bg-paper text-brown" : "bg-paper-dark text-charcoal-light"}`}
              >
                {a.kind}
              </span>
              <span className="font-serif-jp text-[15px] tracking-wide">{a.title}</span>
              {active && <span className="ml-auto text-[11px]">表示中</span>}
            </span>
            <span className="mt-1 block text-[12px]">{a.handle}</span>
            <span className={`block text-[11px] ${active ? "text-beige" : "text-greige"}`}>{a.note}</span>
          </Link>
        );
      })}
    </nav>
  );
}
