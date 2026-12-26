import { Label } from "@/components/ui/Emphasis";
import PriceLabel from "@/components/ui/PriceLabel";
import { heavy } from "@/lib/heavy-font";
import type { Menu } from "@/lib/types";

export default function MenuCard({ menu }: { menu: Menu }) {
  const recommended = menu.is_recommended;

  return (
    <div
      className={`relative flex h-full flex-col rounded-md bg-white p-5 md:p-7 ${
        recommended ? "border-2 border-accent" : "border border-beige"
      }`}
    >
      {recommended && (
        <span className="absolute -top-3.5 left-4">
          <Label>おすすめ</Label>
        </span>
      )}
      <h3 className="font-sans-jp! text-lg font-bold! tracking-normal! text-ink">{menu.name}</h3>
      {menu.duration_min && (
        <p className="text-xs tracking-wider text-brown">約{menu.duration_min}分</p>
      )}
      {menu.description && (
        <p className="mb-4 mt-3 flex-1 text-sm leading-relaxed text-charcoal-light">
          {menu.description}
        </p>
      )}
      <div className="border-t border-beige pt-3">
        <PriceLabel
          menu={menu}
          className="text-accent"
          amountClassName={`${heavy.className} text-[30px] leading-tight`}
        />
      </div>
    </div>
  );
}
