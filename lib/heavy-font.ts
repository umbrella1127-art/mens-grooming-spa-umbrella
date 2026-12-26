import { Shippori_Mincho } from "next/font/google";

/** 大きい言葉と数字だけに使う太い明朝 */
export const heavy = Shippori_Mincho({
  weight: ["700"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
});
