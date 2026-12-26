import { Label } from "@/components/ui/Emphasis";
import { heavy } from "@/lib/heavy-font";

/** 通常価格→キャンペーン価格を強調して見せるコースカード */
export default function CampaignPriceCard({
  nameEn,
  nameJa,
  duration,
  content,
  description,
  originalPrice,
  campaignPrice,
  recommended = false,
}: {
  nameEn: string;
  nameJa: string;
  duration: string;
  content: string;
  description?: string;
  originalPrice: string;
  campaignPrice: string;
  recommended?: boolean;
}) {
  return (
    <div
      className={`relative flex h-full flex-col rounded-md bg-white p-5 ${
        recommended ? "border-2 border-accent" : "border border-beige"
      }`}
    >
      {recommended && (
        <span className="absolute -top-3.5 left-4">
          <Label>迷ったら、これ</Label>
        </span>
      )}
      <h3 className="font-sans-jp! text-xl font-bold! tracking-normal! text-ink">{nameJa}</h3>
      <p className="text-xs tracking-wider text-brown">
        {nameEn}・{duration}
      </p>
      <p className="mt-3 text-sm font-bold leading-relaxed text-charcoal">{content}</p>
      {description && (
        <p className="mt-2 flex-1 text-sm leading-relaxed text-charcoal-light">{description}</p>
      )}
      <p className="mt-3 border-t border-beige pt-3 text-xs text-charcoal-light">
        通常価格 <span className="line-through">{originalPrice}</span>　キャンペーン価格
      </p>
      <p className={`${heavy.className} text-[34px] leading-tight text-accent`}>
        {campaignPrice}
        <span className="ml-1 font-sans-jp text-xs font-normal text-charcoal-light">（税込）</span>
      </p>
    </div>
  );
}
