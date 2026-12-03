import ReviewShell from "@/components/sections/ReviewShell";
import { buildMetadata } from "@/lib/seo";

export function generateMetadata() {
  const metadata = buildMetadata({
    title: "ご感想の下書き",
    description: "ご来店後の感想を、質問に答えて下書きにできます。",
    path: "/review",
  });
  // 来店したお客様に店頭のQRで案内するページ。検索結果には出さない。
  return { ...metadata, robots: { index: false, follow: false } };
}

export default function ReviewPage() {
  return <ReviewShell />;
}
