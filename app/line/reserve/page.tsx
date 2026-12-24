import type { Metadata } from "next";
import ReserveForm from "@/components/reserve/ReserveForm";
import { SITE_NAME } from "@/lib/seo";

// LINEのリッチメニューから開く、予約相談の入力画面。検索には出さない。
export const metadata: Metadata = {
  title: `ご予約のご相談｜${SITE_NAME}`,
  robots: { index: false, follow: false },
};

export default function LineReservePage() {
  return <ReserveForm />;
}
