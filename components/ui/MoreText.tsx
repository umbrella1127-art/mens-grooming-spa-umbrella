/** 長い説明を「押すと開く」形にする（文章はページに残るので、検索からも読める） */
export default function MoreText({
  label = "くわしく読む",
  tone = "dark",
  children,
}: {
  label?: string;
  tone?: "dark" | "light";
  children: React.ReactNode;
}) {
  return (
    <details className="group mx-auto mt-6 max-w-2xl">
      <summary
        className={`mx-auto flex w-fit cursor-pointer list-none items-center gap-2 rounded-full border px-6 py-2 text-sm font-bold [&::-webkit-details-marker]:hidden ${
          tone === "dark" ? "border-accent text-accent" : "border-beige text-beige"
        }`}
      >
        {label}
        <span aria-hidden="true" className="text-lg leading-none transition-transform group-open:rotate-45">
          ＋
        </span>
      </summary>
      <div className="mt-6">{children}</div>
    </details>
  );
}
