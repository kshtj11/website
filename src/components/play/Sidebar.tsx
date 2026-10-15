"use client";

import type { ReactNode } from "react";
import clsx from "clsx";
import type { PlayGroup } from "@/content/play";

const LEAF_TEXT = "t-label text-left transition-colors"; // Body/Label

/**
 * Slides its content open/closed. The outer grid row animates between 0fr and 1fr, which tweens
 * to the content's real height — no fixed max-height to guess.
 */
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
 * Play's left rail (202px, sticky). A group slides open to list its sections while one of them is on
 * screen, and slides shut when you scroll past.
 *   group      t-label zinc-400 → zinc-500 while open
 *   section    indented 12px; current = brand accent; piece count in zinc-300
 *   rhythm     8px between rows
 * A group with one same-named section is a single flat item.
 */
export default function Sidebar({
  groups,
  activeId,
  onSelect,
}: {
  groups: PlayGroup[];
  activeId: string;
  onSelect: (sectionId: string) => void;
}) {
  return (
    <nav aria-label="Play sections" className="flex flex-col items-start gap-2">
      {groups.map((group) => {
        const groupActive = group.sections.some((s) => s.id === activeId);
        const flat = group.sections.length === 1 && group.sections[0].label === group.label;

        if (flat) {
          const s = group.sections[0];
          return (
            <button key={group.id} type="button" onClick={() => onSelect(s.id)} className="px-0.5">
              <span className={clsx(LEAF_TEXT, groupActive ? "text-[var(--brand-accent)]" : "text-zinc-400 hover:text-zinc-500")}>
                {group.label}
              </span>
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
                    <span
                      className={clsx(
                        LEAF_TEXT,
                        activeId === s.id ? "text-[var(--brand-accent)]" : "text-zinc-400 hover:text-zinc-500",
                      )}
                    >
                      {s.label}
                      {s.pieces.length > 0 && <span className="ml-1 text-zinc-300">{s.pieces.length}</span>}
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
