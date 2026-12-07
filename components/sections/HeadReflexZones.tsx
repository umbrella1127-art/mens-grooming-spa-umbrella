"use client";

import Image from "next/image";
import { useState } from "react";

// 図は美容室 umbrella のサイト（umbrella-no9.net/spa）のもの。2026-12-03 オーナーの指示で掲載。
// スマホで見やすいように、横一列の4つの頭を2段2列に並べ替えている。
// 表示はお悩みの言葉にし、「解消」「改善」などの言い切りは書かない。
const ZONES = [
  "体のリズムの乱れ",
  "目の疲れ",
  "お腹まわりの調子",
  "めぐりの悪さ",
  "ストレス・眠りの浅さ",
  "全身の疲れ・食欲",
  "イライラ",
  "お顔のたるみ・シミ",
  "むくみ・くすみ・クマ",
];

export default function HeadReflexZones() {
  const [active, setActive] = useState(1);

  return (
    <div className="mx-auto max-w-md">
      <p className="mb-3 text-center text-sm text-ink">気になることを選んでください</p>
      <div className="grid grid-cols-2 gap-2">
        {ZONES.map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={`rounded-sm border px-2 py-2.5 text-sm transition-colors last:col-span-2 ${
              i === active
                ? "border-brown bg-brown text-paper"
                : "border-beige bg-paper text-charcoal hover:border-brown"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <p className="mt-6 text-center font-serif-jp text-base text-ink" aria-live="polite">
        「{ZONES[active]}」が気になる方は
      </p>
      {/* 最後の2枚は色の付いた場所ではなく、矢印で流れを示す図 */}
      <p className="mb-3 text-center text-sm text-charcoal-light">
        {active >= 7 ? "矢印で示した流れです。" : "色の付いた場所です。"}
      </p>
      {/* 9枚を重ねておき、切り替え時に読み込み待ちが出ないようにする */}
      <div className="relative aspect-[440/536] overflow-hidden rounded-sm bg-ink">
        {ZONES.map((label, i) => (
          <Image
            key={label}
            src={`/images/reflex/zone-${i + 1}.jpg`}
            alt={i === active ? `頭の反射区の図。「${label}」の場所` : ""}
            aria-hidden={i !== active}
            fill
            sizes="(min-width: 768px) 448px, 100vw"
            className={`object-cover ${i === active ? "opacity-100" : "opacity-0"}`}
          />
        ))}
      </div>
    </div>
  );
}
