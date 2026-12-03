"use client";

import { useState } from "react";
import { playGroups, playSections, type PlayPiece } from "@/content/play";
import SideRail, { type RailGroup } from "../layout/SideRail";
import PlaySectionView from "./PlaySectionView";
import Lightbox from "./Lightbox";

const railGroups: RailGroup[] = playGroups.map((g) => ({
  id: g.id,
  label: g.label,
  sections: g.sections.map((s) => ({ id: s.id, label: s.label, count: s.pieces.length })),
}));

/** Play tab body: the shared side rail (layout/SideRail) + galleries 48px apart. */
export default function PlayPage() {
  // Lightbox: the opened section's viewable pieces + which one is showing (null = closed).
  const [open, setOpen] = useState<{ pieces: PlayPiece[]; index: number | null }>({ pieces: [], index: null });

  return (
    <>
      <SideRail groups={railGroups} label="Play sections" className="gap-12">
        {playSections.map((section) => (
          <PlaySectionView
            key={section.id}
            section={section}
            onOpen={(p) => {
              const pieces = section.pieces.filter((x) => x.src);
              if (p.src) setOpen({ pieces, index: pieces.indexOf(p) });
            }}
          />
        ))}
      </SideRail>

      <Lightbox
        pieces={open.pieces}
        index={open.index}
        onIndexChange={(index) => setOpen((o) => ({ ...o, index }))}
        onClose={() => setOpen((o) => ({ ...o, index: null }))}
      />
    </>
  );
}
