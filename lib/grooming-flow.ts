// カット＋シェービング＋ヘッドスパ（「月」「浄」共通）の来店の流れ。
// トップページ（短い版）と /menu/first-grooming（詳しい版）で共有する。
// 順番と内容は 2026-12-03 にオーナーが確認済み。

export interface GroomingFlowStep {
  title: string;
  lines: string[];
  link?: { href: string; label: string };
}

export const GROOMING_FLOW: GroomingFlowStep[] = [
  { title: "カウンセリング", lines: ["気になることを伺います。"] },
  {
    title: "マイクロスコープで頭皮チェック",
    lines: ["今の状態を、一緒に確認します。"],
  },
  {
    title: "カット",
    lines: ["髪と頭の状態に合わせて整えます。"],
    link: { href: "/menu/cut", label: "メンズカットを詳しく見る" },
  },
  {
    title: "シェービング",
    lines: ["ヒゲも、産毛も整えます。"],
    link: { href: "/menu/shaving", label: "シェービングを詳しく見る" },
  },
  {
    title: "ヘッドスパ",
    lines: ["横になって、頭をゆっくりほぐします。", "「月」35分／「浄」50分"],
    link: { href: "/menu/head-spa", label: "ヘッドスパを詳しく見る" },
  },
  { title: "肩のマッサージ", lines: ["肩まわりもほぐします。"] },
  {
    title: "マイクロスコープで再チェック",
    lines: ["施術後の頭皮を見比べます。"],
  },
  {
    title: "ドライ・仕上げ",
    lines: ["髪を乾かしながら、", "途中でもう一度、肩のマッサージ。"],
  },
  {
    title: "アフターカウンセリング",
    lines: ["ご自宅での過ごし方と、", "次の来店の目安をお伝えします。"],
  },
];
