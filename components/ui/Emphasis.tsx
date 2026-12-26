/**
 * 文字の強弱の道具（2026-12-26 井上さんと決めたルール）。
 * 全部読まなくても、ここだけ拾えば意味が通じるようにする。1つの段落に1か所まで。
 */

/** 大事な言葉に引くマーカー */
export function Mark({ children }: { children: React.ReactNode }) {
  return (
    <strong className="bg-[linear-gradient(transparent_60%,var(--color-marker)_60%)] font-bold text-ink">
      {children}
    </strong>
  );
}

/** 条件や特徴を、ひと目で拾えるラベルにする */
export function Label({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded-sm bg-accent px-3 py-0.5 text-[13px] font-bold text-white">
      {children}
    </span>
  );
}
