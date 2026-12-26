// サーバー/クライアント両方から参照するナビゲーション定義
export const NAV_ITEMS: { href: string; label: string }[] = [
  { href: "/", label: "TOP" },
  { href: "/first-visit", label: "初めての方へ" },
  // 売り切るページ（2026-12-27 井上さんの指示で一覧に追加）
  { href: "/lp/head-spa", label: "疲れが抜けない方へ" },
  { href: "/menu", label: "メニュー・料金" },
  { href: "/menu/first-grooming", label: "初回グルーミング" },
  { href: "/menu/head-spa", label: "ヘッドスパ" },
  { href: "/menu/facial", label: "フェイシャル" },
  { href: "/menu/shaving", label: "シェービング" },
  { href: "/menu/hair-growth", label: "育毛" },
  { href: "/menu/inner-beauty", label: "インナービューティー" },
  { href: "/menu/slimming", label: "メンズ痩身" },
  { href: "/gift", label: "ギフト" },
  { href: "/about", label: "井上について" },
  { href: "/membership", label: "MEMBERSHIP" },
  { href: "/faq", label: "よくある質問" },
  { href: "/blog", label: "BLOG" },
  { href: "/access", label: "ACCESS" },
  { href: "/reserve", label: "ご予約について" },
];
