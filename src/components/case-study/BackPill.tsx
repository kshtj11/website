import Link from "next/link";
import PeekCards, { type PeekItem } from "../shared/Peek";

/**
 * "‹ Back" pill at the top of the case-study rail. Hover/focus fans the covers of the grid it returns to
 * (shared/Peek, dir "right"); each cover is a shortcut straight to that project.
 * Colours = ProjectChip: brand tint at rest, solid brand on hover.
 */
export default function BackPill({ href, label, items }: { href: string; label: string; items: PeekItem[] }) {
  return (
    <div className="peek relative isolate w-fit">
      <Link
        href={href}
        className="group relative z-10 inline-flex items-center gap-1.5 rounded-full bg-[var(--brand-accent-soft)] py-1.5 pl-2.5 pr-3.5 text-sm font-semibold text-[var(--brand-accent)] transition-colors duration-200 hover:bg-[var(--brand-accent)] hover:text-white focus-visible:bg-[var(--brand-accent)] focus-visible:text-white"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-x-0.5">
          <path d="M8.5 3 4.5 7l4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        {label}
      </Link>
      <PeekCards items={items} dir="right" />
    </div>
  );
}
