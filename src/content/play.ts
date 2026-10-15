import { mediaBySlug, pic } from "./media";
import { isVisible, type Status } from "./status";

/**
 * PLAY PAGE — sidebar + sectioned masonry gallery.
 *
 *   Sidebar group  ("Experiments")           ← collapsible, expands while one of its sections is on screen
 *     └ Section    ("Tiles Mosaic Tool" 10) ← a header row + a gallery of pieces; count = pieces.length
 *         └ Piece  (one image + caption)     ← click opens the lightbox
 *
 * A group with a single section and no label of its own renders as a flat sidebar item.
 * Images go in /public/play/<section-id>/… ; omit `src` to get a sized placeholder.
 * All titles/captions below are PLACEHOLDERS.
 */

export type PlayPiece = {
  src?: string;
  /** Bigger file for the lightbox (optional; falls back to src) */
  fullSrc?: string;
  /** Caption under the piece; leave "" for no caption */
  title: string;
  /** Description for screen readers when there's no title */
  alt?: string;
  /** Grey text after the title: medium, year, tool… */
  meta?: string;
  /** width / height. 0.8 = 4:5 portrait (default), 1 = square, 1.5 = 3:2 landscape */
  aspect?: number;
};

export type PlaySection = {
  /** "draft" = visible locally only (see status.ts) */
  status?: Status;
  /** Anchor id, also used in the URL hash (#tiles-tool) */
  id: string;
  label: string;
  /** "plain" = inset grey label · "ruled" = label + hairline */
  header?: "plain" | "ruled";
  /** Optional link at the right end of the header row */
  action?: { label: string; href: string };
  /** Masonry columns on desktop: 3 (default) or 2 for bigger pieces like photos */
  columns?: 2 | 3;
  /** "masonry" (default) or "carousel": one sideways-scrolling row with ‹ › buttons */
  layout?: "masonry" | "carousel";
  /** Don't download images until the visitor scrolls near (connection-aware; tap-to-load on slow data) */
  deferred?: boolean;
  pieces: PlayPiece[];
};

export type PlayGroup = {
  id: string;
  label: string;
  sections: PlaySection[];
};

/** A real piece from the image pipeline (sized automatically, GIFs stay animated). */
function piece(slug: string, file: string, title: string, meta?: string): PlayPiece {
  const img = pic(slug, file, title);
  // Animated pieces show the light card copy in the grid and the full file in the lightbox.
  return { src: img.card ?? img.src, fullSrc: img.src, title, meta, aspect: img.width / img.height };
}

/**
 * Every processed image in a folder (e.g. media-src/Play/02 Sketchbook → "sketchbook"), in file order.
 * Grid shows the light card copy; the lightbox opens the full-quality file.
 * `titles` maps a file number ("08" for 08.jpg) to a caption; others get none.
 */
function collection(slug: string, alt: string, titles: Record<string, string> = {}): PlayPiece[] {
  return (mediaBySlug[slug]?.images ?? []).map((img) => {
    const name = img.src.split("/").pop()!.replace(/\.[^.]+$/, "");
    return { src: img.card ?? img.src, fullSrc: img.src, title: titles[name] ?? "", alt, aspect: img.width / img.height };
  });
}

/** Placeholder pieces with a mix of aspect ratios so the masonry is visible. */
function placeholders(n: number, title = "Untitled"): PlayPiece[] {
  const aspects = [0.8, 1.25, 1, 0.75, 1.5, 0.8];
  return Array.from({ length: n }, (_, i) => ({
    title: `${title} ${i + 1}`,
    meta: "2025",
    aspect: aspects[i % aspects.length],
  }));
}

const allPlayGroups: PlayGroup[] = [
  {
    id: "experiments",
    label: "Experiments",
    sections: [
      {
        id: "tiles-mosaic-tool",
        label: "Tiles Mosaic Tool",
        action: { label: "Case study", href: "/play/tiles-mosaic-tool/" },
        pieces: [
          piece("tiles-mosaic-tool", "01", "hi", "type, animated"),
          piece("tiles-mosaic-tool", "02", "S.T.D. P.C.O. I.S.D.", "quadtree"),
          piece("tiles-mosaic-tool", "03", "I love glazing", "type"),
          piece("tiles-mosaic-tool", "04", "नमस्ते", "GIF"),
          piece("tiles-mosaic-tool", "05", "Devanagari", "image"),
          piece("tiles-mosaic-tool", "06", "honk", "type"),
          piece("tiles-mosaic-tool", "07", "Framed scene", "image"),
          piece("tiles-mosaic-tool", "08", "serif", "type"),
          piece("tiles-mosaic-tool", "09", "Letterform", "border"),
          piece("tiles-mosaic-tool", "10", "A painting, re-tiled", "image"),
        ],
      },
      {
        id: "fractal-visualizer",
        status: "draft",
        label: "Fractal Visualizer",
        action: { label: "Case study", href: "/play/fractal-visualizer/" },
        pieces: placeholders(6, "Fractal"),
      },
    ],
  },
  {
    // Single section with the same label → shows as one flat sidebar item.
    id: "sketchbook",
    label: "Sketchbook",
    sections: [
      {
        id: "sketchbook",
        label: "Sketchbook",
        header: "ruled",
        pieces: collection("sketchbook", "Sketchbook page", {
          "08": "Alain de",
          "14": "Frenchanda",
          "15": "I love slugs",
          "16": "Paar-e-taalab",
          "17": "Pierce banana",
        }),
      },
    ],
  },
  {
    id: "photography",
    label: "Photography",
    // Lowest on the page, so both sections load lazily.
    sections: [
      {
        id: "photography",
        label: "2026",
        header: "ruled",
        columns: 2,
        deferred: true,
        pieces: collection("photography-2026", "Photograph, 2026"),
      },
      {
        // media-src/Play/03 Photography/02 2022
        id: "photography-2022",
        label: "2022",
        header: "ruled",
        columns: 2,
        deferred: true,
        pieces: collection("photography-2022", "Photograph, 2022"),
      },
    ],
  },
];

/** Groups with draft sections removed (on the live site); empty groups disappear. */
export const playGroups: PlayGroup[] = allPlayGroups
  .map((g) => ({ ...g, sections: g.sections.filter(isVisible) }))
  .filter((g) => g.sections.length > 0);

export const playSections = playGroups.flatMap((g) => g.sections);
