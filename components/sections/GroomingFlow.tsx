import Link from "next/link";
import { GROOMING_FLOW } from "@/lib/grooming-flow";

/** 来店の流れを番号つきの縦並びで見せる。compact は番号と項目名だけ。 */
export default function GroomingFlow({ compact = false }: { compact?: boolean }) {
  return (
    <ol className="mx-auto w-fit max-w-full">
      {GROOMING_FLOW.map((step, i) => (
        <li
          key={step.title}
          className={`relative pl-12 last:pb-0 ${compact ? "pb-4" : "pb-8"}`}
        >
          {i < GROOMING_FLOW.length - 1 && (
            <span
              aria-hidden
              className="absolute bottom-0 left-[17px] top-9 w-px bg-greige"
            />
          )}
          <span
            aria-hidden
            className="absolute left-0 top-0 flex h-9 w-9 items-center justify-center rounded-full bg-accent font-bold text-white"
          >
            {i + 1}
          </span>
          <h3 className="pt-[5px] font-sans-jp! text-base font-bold! tracking-normal! text-ink">{step.title}</h3>
          {!compact && (
            <>
              {step.lines.map((line) => (
                <p key={line} className="text-sm text-charcoal-light">
                  {line}
                </p>
              ))}
              {step.link && (
                <Link
                  href={step.link.href}
                  className="mt-2 inline-block text-sm text-brown underline underline-offset-4 transition-opacity hover:opacity-70"
                >
                  {step.link.label} →
                </Link>
              )}
            </>
          )}
        </li>
      ))}
    </ol>
  );
}
