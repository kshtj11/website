"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import type { PlayPiece, PlaySection } from "@/content/play";
import { useDeferredLoad } from "@/hooks/useDeferredLoad";
import MediaFrame from "../shared/MediaFrame";
import { Reveal } from "../shared/Reveal";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "../shared/icons";

function SectionHeader({ section }: { section: PlaySection }) {
  const action = section.action && (
    <Link
      href={section.action.href}
      className="inline-flex shrink-0 items-center gap-1 pr-2.5 text-base text-zinc-500 transition-colors hover:text-[var(--brand-accent)]"
    >
      {section.action.label}
      <ArrowUpRight />
    </Link>
  );

  if (section.header === "ruled") {
    // Label + full-width hairline
    return (
      <div className="flex w-full flex-col gap-2">
        <div className="flex w-full items-center gap-3">
          <p className="flex-1 t-card text-zinc-400">{section.label}</p>
          {action}
        </div>
        <div className="rule" />
      </div>
    );
  }

  // Inset label, no rule
  return (
    <div className="flex w-full items-center gap-3">
      <p className="ml-2 flex-1 t-card text-zinc-400">{section.label}</p>
      {action}
    </div>
  );
}

function PieceCard({ piece, onOpen, loaded = true }: { piece: PlayPiece; onOpen: (p: PlayPiece) => void; loaded?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(piece)}
      className="group flex w-full cursor-pointer flex-col items-start gap-2 text-left"
    >
      <div className="w-full transition-transform duration-300 group-hover:scale-[0.99]">
        {/* Until a deferred section is ready, only its quadtree placeholder renders (no download). */}
        <MediaFrame
          src={loaded ? piece.src : undefined}
          loader="quadtree"
          qtSrc={piece.src}
          alt={piece.alt ?? piece.title}
          aspect={String(piece.aspect ?? 0.8)}
          rounded="rounded-2xl"
          placeholderLabel={piece.src ? undefined : `${piece.aspect ?? 0.8} ratio`}
        />
      </div>
      {(piece.title || piece.meta) && (
        <p className="px-2 text-sm leading-snug">
          <span className="text-zinc-600">{piece.title}</span>
          {piece.meta && <span className="ml-1.5 text-zinc-400">{piece.meta}</span>}
        </p>
      )}
    </button>
  );
}

/**
 * Carousel: one row of pieces at a fixed height (480px desktop, 260px mobile; each piece keeps its
 * own ratio), scrolling sideways with snap. ‹ › buttons sit over the edges and scroll ~80% of the
 * row; each hides when there's nothing more that way. Trackpad / touch / shift-wheel scroll too.
 */
function Carousel({ pieces, onOpen, loaded }: { pieces: PlayPiece[]; onOpen: (p: PlayPiece) => void; loaded: boolean }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);
  useEffect(() => {
    measure();
    const el = rowRef.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [measure]);

  const scroll = (dir: number) => {
    const el = rowRef.current;
    el?.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };
  const arrow =
    "absolute top-[calc(50%-14px)] z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-zinc-600 shadow-lift backdrop-blur-sm transition-opacity duration-200 hover:bg-white hover:text-zinc-800";

  return (
    <div className="relative w-full">
      <div
        ref={rowRef}
        onScroll={measure}
        className="no-scrollbar flex w-full snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain"
      >
        {pieces.map((piece, i) => (
          <div
            key={i}
            className="h-[480px] shrink-0 snap-start max-md:h-[260px]"
            style={{ aspectRatio: String(piece.aspect ?? 1.5) }}
          >
            <PieceCard piece={piece} onOpen={onOpen} loaded={loaded} />
          </div>
        ))}
      </div>
      <button
        type="button"
        aria-label="Scroll left"
        onClick={() => scroll(-1)}
        className={clsx(arrow, "left-3", edges.start && "pointer-events-none opacity-0")}
      >
        <ChevronLeft />
      </button>
      <button
        type="button"
        aria-label="Scroll right"
        onClick={() => scroll(1)}
        className={clsx(arrow, "right-3", edges.end && "pointer-events-none opacity-0")}
      >
        <ChevronRight />
      </button>
    </div>
  );
}

/**
 * One section: header row, 12px gap, then the gallery (16px gutters).
 *   columns 3 (default): 2-column grid below lg, 3-column CSS masonry at lg+
 *   columns 2 (photos):  1 column below lg, 2-column masonry at lg+
 *   layout "carousel":   one sideways-scrolling row (see Carousel)
 * deferred: images don't download until the visitor scrolls near (see useDeferredLoad).
 */
export default function PlaySectionView({
  section,
  onOpen,
}: {
  section: PlaySection;
  onOpen: (p: PlayPiece) => void;
}) {
  const ref = useRef<HTMLElement>(null);
  const { ready, needsTap, load } = useDeferredLoad(ref, !!section.deferred);
  const two = section.columns === 2;
  return (
    <section ref={ref} id={section.id} data-play-section className="flex w-full scroll-mt-24 flex-col items-start gap-3">
      <Reveal kind="text" className="w-full">
        <SectionHeader section={section} />
      </Reveal>
      {needsTap && (
        <button type="button" onClick={load} className="btn btn-quiet">
          Load {section.pieces.length} photos
        </button>
      )}
      {section.layout === "carousel" ? (
        <Reveal className="w-full">
          <Carousel pieces={section.pieces} onOpen={onOpen} loaded={ready} />
        </Reveal>
      ) : (
        <div
          className={
            two
              ? "grid w-full grid-cols-1 items-start gap-4 lg:block lg:columns-2"
              : "grid w-full grid-cols-2 items-start gap-4 lg:block lg:columns-3"
          }
        >
          {section.pieces.map((piece, i) => (
            <Reveal key={i} className="break-inside-avoid lg:mb-4">
              <PieceCard piece={piece} onOpen={onOpen} loaded={ready} />
            </Reveal>
          ))}
        </div>
      )}
    </section>
  );
}
