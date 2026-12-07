// はじめての方の「体験メニュー」。/menu/cut の表示だけがここを情報源にする。
// 価格・所要時間・内容は 2026-12-07 に井上さん（オーナー）が確認済み（ホットペッパーのクーポンと同内容）。
// 2026-12〜2027-02 のお試し。終了を決めたらこのファイルの EXPERIENCE_MENU_ACTIVE を false にする。
// 「今だけ」「期間限定」「残り○名」などの煽りは書かない。9,900円〜のグルーミングコースとは別物と伝えること。

export const EXPERIENCE_MENU_ACTIVE = true;

export const EXPERIENCE_MENU = {
  name: "【初回】大人のカット＋シェービング＋選べる体験",
  price: "7,700円（税込）",
  duration: "約90分（問診を含みます）",
  audience: "はじめてご来店の方",
  options: [
    { label: "頭のつぼ押し", note: "約3分" },
    { label: "顔の簡単なマッサージ", note: "" },
    { label: "鼻毛ワックス", note: "" },
  ],
} as const;
