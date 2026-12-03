"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import clsx from "clsx";

/**
 * SIDE RAIL — one layout for every long page with sections (Play tab, Work + Play case studies).
 *
 *   ┌──────────┬───────────────────────────────┐
 *   │ 202px    │ content column (flex-1)        │   gap-4, page gutters px-16 (px-6 mobile)
 *   │ sticky   │ <section id data-rail-section> │   sidebar sticks under the top bar (top-24)
 *   │ rail     │ <section …>                    │   hidden below lg (1024px) → one long scroll
 *   └──────────┴───────────────────────────────┘
 *
 * Mark each section with `id` + `data-rail-section` (and scroll-mt-24); the rail highlights the one
 * whose top has passed SPY_LINE, and clicking an item smooth-scrolls to it and sets #id in the URL.
 */

export type RailItem = { id: string; label: string; /** grey number after the label (e.g. piece count) */ count?: number };
/** A group with one item of the same label renders as a single flat row. */
export type RailGroup = { id: string; label: string; sections: RailItem[] };

/** A section counts as "current" once its top passes this line (px from viewport top). */
const SPY_LINE = 250;
const LEAF_TEXT = "t-label text-left transition-colors"; // Body/Label

/** Slides open/closed: the grid row tweens 0fr ↔ 1fr, i.e. to the content's real height. */
function SlideOpen({ open, children }: { open: boolean; children: ReactNode }) {
  return (
    <div
      inert={!open}
      className={clsx(
        "grid w-full min-w-0 transition-[grid-template-rows,opacity] duration-[240ms] ease-[var(--ease-out)]",
        open ? "opacity-100" : "opacity-0",
      )}
      style={{ gridTemplateRows: open ? "1fr" : "0fr" }}
    >
      <div className="min-h-0 overflow-hidden">{children}</div>
    </div>
  );
}

/**
 * The rail's list. A group slides open to list its sections while one of them is on screen.
 *   group      t-label zinc-400 → zinc-500 while open
 *   section    indented 12px; current = brand accent; count in zinc-300
 *   rhythm     8px between rows
 */
export function RailNav({
  groups,
  activeId,
  onSelect,
  label,
}: {
  groups: RailGroup[];
  activeId: string;
  onSelect: (sectionId: string) => void;
  label: string;
}) {
  const leaf = (active: boolean) =>
    clsx(LEAF_TEXT, active ? "text-[var(--brand-accent)]" : "text-zinc-400 hover:text-zinc-500");

  return (
    <nav aria-label={label} className="flex flex-col items-start gap-2">
      {groups.map((group) => {
        const groupActive = group.sections.some((s) => s.id === activeId);
        const flat = group.sections.length === 1 && group.sections[0].label === group.label;

        if (flat) {
          const s = group.sections[0];
          return (
            <button key={group.id} type="button" onClick={() => onSelect(s.id)} className="px-0.5">
              <span className={leaf(groupActive)}>{group.label}</span>
            </button>
          );
        }

        return (
          <div key={group.id} className="flex w-full min-w-0 flex-col items-start">
            <button type="button" onClick={() => onSelect(group.sections[0].id)} className="px-0.5">
              <span className={clsx(LEAF_TEXT, groupActive ? "text-zinc-500" : "text-zinc-400 hover:text-zinc-500")}>
                {group.label}
              </span>
            </button>
            <SlideOpen open={groupActive}>
              <div className="flex flex-col items-start gap-2 pt-2">
                {group.sections.map((s) => (
                  <button key={s.id} type="button" onClick={() => onSelect(s.id)} className="pl-3">
                    <span className={leaf(activeId === s.id)}>
                      {s.label}
                      {s.count ? <span className="ml-1 text-zinc-300">{s.count}</span> : null}
                    </span>
                  </button>
                ))}
              </div>
            </SlideOpen>
          </div>
        );
      })}
    </nav>
  );
}

/** Rail + content column, with scroll spy. `header` sits above the list (e.g. a back link). */
export default function SideRail({
  groups,
  label,
  header,
  className,
  children,
}: {
  groups: RailGroup[];
  label: string;
  header?: ReactNode;
  /** extra classes for the content column (gaps, max width) */
  className?: string;
  children: ReactNode;
}) {
  const [activeId, setActiveId] = useState(groups[0]?.sections[0]?.id ?? "");
  const clickLock = useRef<number | null>(null);

  // Scroll spy: the last section whose top is above the spy line wins.
  useEffect(() => {
    const onScroll = () => {
      if (clickLock.current !== null) return;
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-rail-section]"));
      let current = els[0]?.id;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= SPY_LINE) current = el.id;
      }
      // At the very bottom, the last section wins even if it's short.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        current = els[els.length - 1]?.id ?? current;
      }
      if (current) setActiveId(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleSelect = useCallback((id: string) => {
    setActiveId(id);
    // Hold the highlight on the clicked item while the smooth scroll passes other sections.
    if (clickLock.current) window.clearTimeout(clickLock.current);
    clickLock.current = window.setTimeout(() => (clickLock.current = null), 800);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
    history.replaceState(null, "", `#${id}`);
  }, []);

  return (
    <div className="relative flex w-full shrink-0 flex-col items-start gap-4 px-16 pt-2 max-md:px-6 lg:flex-row">
      <aside className="z-30 hidden w-[202px] shrink-0 pb-8 lg:sticky lg:top-24 lg:flex lg:flex-col lg:gap-6">
        {header}
        <RailNav groups={groups} activeId={activeId} onSelect={handleSelect} label={label} />
      </aside>
      <div className={clsx("flex w-full min-w-0 flex-1 flex-col items-start pb-8", className)}>{children}</div>
    </div>
  );
}
