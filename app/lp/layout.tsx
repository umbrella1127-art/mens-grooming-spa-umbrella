import { GoogleAnalytics } from "@next/third-parties/google";
import Clarity from "@/components/analytics/Clarity";
import ScrollTracker from "@/components/analytics/ScrollTracker";
import MobileLineBar from "@/components/layout/MobileLineBar";
import { getSettings } from "@/lib/cms";

/**
 * 「売り切るページ」用。寄り道をなくすため、メニューやフッターのリンクは出さない。
 * ボタンは「LINEで相談・予約」だけにする（2026-12-26 井上さん）。
 */
export default async function LpLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_ID;

  return (
    <>
      <main className="flex-1 bg-paper-dark pb-14 md:pb-0">{children}</main>
      <MobileLineBar settings={settings} />
      <ScrollTracker />
      {gaId && <GoogleAnalytics gaId={gaId} />}
      {clarityId && <Clarity projectId={clarityId} />}
    </>
  );
}
