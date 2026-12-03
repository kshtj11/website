import Link from "next/link";

/** Final resting pose of each peek card, relative to its tucked spot behind the pill's right end. */
const FAN = [
  { x: "10px", y: "-12px", r: "-10deg" },
  { x: "44px", y: "-18px", r: "3deg" },
  { x: "78px", y: "-10px", r: "14deg" },
];

export type PeekItem = { src: string; href: string; title: string };

/**
 * "‹ Back" pill that previews where it goes: on hover/focus, up to 3 project covers (square, like the Work
 * cards) spring up out from behind it and fan to the right (45ms stagger, slight overshoot). The covers are
 * links: they float for ~0.3s after the pointer leaves, so you can glide onto one and jump straight there.
 * Pure CSS (.peek in globals.css), no layout shift. Colours = ProjectChip: tint at rest, solid on hover.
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
      <div className="absolute right-2 top-1/2 z-0">
        {items.slice(0, 3).map((it, i) => (
          <Link
            key={it.href}
            href={it.href}
            aria-label={it.title}
            title={it.title}
            className="peek-card absolute -top-[22px] left-0 block size-11 overflow-hidden rounded-[10px] shadow-[var(--shadow-lift)] ring-2 ring-white"
            style={{ "--i": i, "--x": FAN[i].x, "--y": FAN[i].y, "--r": FAN[i].r } as React.CSSProperties}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={it.src} alt="" className="size-full max-w-none object-cover" />
          </Link>
        ))}
      </div>
    </div>
  );
}
