import { Mark } from "@/components/ui/Emphasis";

export interface CheckItem {
  before?: string;
  /** マーカーを引く言葉 */
  key: string;
  after?: string;
}

/** 「当てはまりますか」のチェック一覧 */
export default function CheckList({ items }: { items: CheckItem[] }) {
  return (
    <ul className="mx-auto max-w-xl">
      {items.map((w) => (
        <li key={w.key} className="flex gap-3.5 border-b border-beige py-4">
          <span aria-hidden="true" className="mt-1.5 h-5 w-5 shrink-0 rounded border-2 border-accent" />
          <span>
            {w.before}
            <span className="inline-block">
              <Mark>{w.key}</Mark>
            </span>
            {w.after}
          </span>
        </li>
      ))}
    </ul>
  );
}
