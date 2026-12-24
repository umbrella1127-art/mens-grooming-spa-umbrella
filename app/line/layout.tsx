import { GoogleAnalytics } from "@next/third-parties/google";

/** LINEの中から開く画面用。サイトのヘッダーやLINEボタンの帯は出さない。 */
export default function LineLayout({ children }: { children: React.ReactNode }) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  return (
    <>
      <main className="flex-1 bg-paper-dark">{children}</main>
      {gaId && <GoogleAnalytics gaId={gaId} />}
    </>
  );
}
