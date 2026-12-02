"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

// HPB画面の中のタブ（サロンレポート／リボン）。月次レポート（/admin/hpb/<月号>）はサロンレポート側に含める。
const TABS = [
  { href: "/admin/hpb", label: "サロンレポート", hint: "毎月のPV・CVR・ACR・新規・ブログ" },
  { href: "/admin/hpb/ribbon", label: "リボン", hint: "比較サロン・口コミ・クーポン構成・空き枠" },
];

export default function HpbTabs() {
  const pathname = usePathname();
  return (
    <nav className="flex flex-wrap gap-2">
      {TABS.map((t) => {
        const active =
          t.href === "/admin/hpb" ? !pathname.startsWith("/admin/hpb/ribbon") : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={`rounded-sm border px-4 py-2 transition-colors ${
              active ? "border-brown bg-brown text-paper" : "border-beige bg-paper text-charcoal hover:bg-paper-dark"
            }`}
          >
            <span className="block text-[13px] font-bold tracking-wide">{t.label}</span>
            <span className={`block text-[10.5px] ${active ? "text-paper/80" : "text-greige"}`}>{t.hint}</span>
          </Link>
        );
      })}
    </nav>
  );
}
