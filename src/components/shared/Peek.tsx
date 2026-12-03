import Link from "next/link";

/**
 * PEEK — a link previews its destination (our take on the "sidequests" fan).
 * Wrap the trigger in an element with class `peek` (relative, isolate) and drop <PeekCards> inside it.
 * On hover/focus up to 3 square covers spring out from behind the trigger (45ms stagger, overshoot),
 * float ~0.3s after the pointer leaves, and are links themselves. Motion lives in globals.css (.peek).
 *   dir "right"  fan to the right and slightly up   (Back pill in the side rail)
 *   dir "down"   fan below, centred on the trigger  (unused; top-bar tab peek was rejected)
 */

export type PeekItem = { src: string; href: string; title: string };
type Dir = "right" | "down";

const FAN: Record<Dir, { x: string; y: string; r: string }[]> = {
  right: [
    { x: "10px", y: "-12px", r: "-10deg" },
    { x: "44px", y: "-18px", r: "3deg" },
    { x: "78px", y: "-10px", r: "14deg" },
  ],
  down: [
    { x: "-40px", y: "40px", r: "-10deg" },
    { x: "0px", y: "48px", r: "2deg" },
    { x: "40px", y: "40px", r: "11deg" },
  ],
};
/** Where the covers hide before they fan out (behind the trigger). */
const TUCK: Record<Dir, { x: string; y: string }> = { right: { x: "-6px", y: "10px" }, down: { x: "0px", y: "-6px" } };
const ANCHOR: Record<Dir, string> = { right: "right-2 top-1/2", down: "left-1/2 top-1/2" };

export default function PeekCards({ items, dir }: { items: PeekItem[]; dir: Dir }) {
  if (!items.length) return null;
  // With fewer than 3 covers, use the middle pose first so a single cover sits centred.
  const poses = items.length === 1 ? [FAN[dir][1]] : items.length === 2 ? [FAN[dir][0], FAN[dir][2]] : FAN[dir];
  return (
    <div className={`absolute z-0 ${ANCHOR[dir]}`}>
      {items.slice(0, 3).map((it, i) => (
        <Link
          key={it.href + it.src}
          href={it.href}
          aria-label={it.title}
          title={it.title}
          className="peek-card absolute -left-[22px] -top-[22px] block size-11 overflow-hidden rounded-[10px] bg-white shadow-[var(--shadow-lift)] ring-2 ring-white"
          style={
            {
              "--i": i,
              "--x": poses[i].x,
              "--y": poses[i].y,
              "--r": poses[i].r,
              "--x0": TUCK[dir].x,
              "--y0": TUCK[dir].y,
            } as React.CSSProperties
          }
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={it.src} alt="" loading="lazy" className="size-full max-w-none object-cover" />
        </Link>
      ))}
    </div>
  );
}
