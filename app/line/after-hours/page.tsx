import type { Metadata } from "next";
import AfterHoursCard from "@/components/reserve/AfterHoursCard";
import { SITE_NAME } from "@/lib/seo";

// LINEのリッチメニュー「時間外のご相談」から開く画面。検索には出さない。
export const metadata: Metadata = {
  title: `時間外のご相談｜${SITE_NAME}`,
  robots: { index: false, follow: false },
};

export default function LineAfterHoursPage() {
  return (
    <div className="mx-auto w-full max-w-[520px] px-4 pb-12 pt-6 text-charcoal">
      <AfterHoursCard />
    </div>
  );
}
