"use client";

import { useEffect, useRef, useState } from "react";
import { buildLevels, noiseColour } from "../motion/blockEngine";

/**
 * Email that copies itself. Click → address goes to the clipboard and the text swaps to "copied!"
 * through blocks, in place:
 *   black: email 2 → 4 → 8px blocks · colour: a bar of random-colour noise blocks as long as the email
 *   (re-rolls twice) · black: "copied!" 8 → 4 → 2px → real text, which pops (scale 1.1) to say "done".
 * ~2.4s later the same swap runs back to the address (no pop). Every step draws something, so the
 * text never blinks out. Clipboard blocked → falls back to opening the mail app.
 */
const ROOT = 16; // quadtree root → levels 16 / 8 / 4 / 2 px
const FRAMES = [0, 55, 105, 150, 215, 270, 320, 360, 395, 425]; // shrinking holds: picks up speed
const BACK_AFTER = 2400;
const COPIED = "copied!";

type Block = [number, number, number];

export default function CopyEmail({ email, className }: { email: string; className?: string }) {
  const [shown, setShown] = useState(email);
  const textRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const width = useRef(0); // the email's width: the bar's length + the button's fixed width
  const busy = useRef(false);
  const timers = useRef<number[]>([]);
  const [minW, setMinW] = useState<number>();

  useEffect(() => {
    document.fonts.ready.then(() => {
      if (!textRef.current) return;
      width.current = textRef.current.offsetWidth;
      setMinW(width.current);
    });
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  /** Swap the visible text `from` → `to` through blocks; calls `done` when the real text is back. */
  const swap = (from: string, to: string, pop: boolean, done: () => void) => {
    const el = textRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(to);
      return done();
    }
    const w = width.current || el.offsetWidth;
    const A = buildLevels(el, from, ROOT, w);
    const B = buildLevels(el, to, ROOT, w);
    const { W, H } = A;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    const ctx = canvas.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const ink = getComputedStyle(el).color;

    /** Black blocks (the text's own colour). */
    const paint = (blocks: Block[]) => {
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = ink;
      for (const [x, y, s] of blocks) ctx.fillRect(x, y, s, s);
    };
    // Noise: every 8px row either text touches, filled across the email's full length with
    // random-colour blocks; ~35% of the 8px cells split into four 4px ones.
    const rows = [...new Set([...A.levels[1], ...B.levels[1]].map(([, y]) => y))];
    const noise = () => {
      ctx.clearRect(0, 0, W, H);
      const fill = (x: number, y: number, s: number) => {
        ctx.fillStyle = `rgb(${noiseColour().join(",")})`;
        ctx.fillRect(x, y, s, s);
      };
      for (const y of rows)
        for (let x = 0; x < w; x += 8)
          if (Math.random() < 0.35) [0, 4].forEach((dx) => [0, 4].forEach((dy) => fill(x + dx, y + dy, 4)));
          else fill(x, y, 8);
    };

    const steps: (() => void)[] = [
      () => {
        paint(A.levels[3]); // looks like the text itself…
        canvas.style.opacity = "1";
        el.style.opacity = "0"; // …so hiding the real text in the same frame shows no gap
      },
      () => paint(A.levels[2]),
      () => paint(A.levels[1]),
      () => {
        noise();
        setShown(to); // swap the hidden text while the noise covers it
      },
      noise,
      noise,
      () => paint(B.levels[1]),
      () => paint(B.levels[2]),
      () => paint(B.levels[3]),
      () => {
        el.style.opacity = "";
        canvas.style.opacity = "0";
        if (pop)
          el.animate([{ transform: "scale(1)" }, { transform: "scale(1.1)" }, { transform: "scale(1)" }], {
            duration: 320,
            easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
          });
        done();
      },
    ];
    steps[0]();
    timers.current = FRAMES.slice(1).map((t, i) => window.setTimeout(steps[i + 1], t));
  };

  const onClick = async () => {
    if (busy.current) return;
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      window.location.href = `mailto:${email}`;
      return;
    }
    busy.current = true;
    swap(email, COPIED, true, () => {
      timers.current.push(
        window.setTimeout(() => swap(COPIED, email, false, () => (busy.current = false)), BACK_AFTER),
      );
    });
  };

  const copied = shown === COPIED;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={copied ? "Email copied" : `Copy email ${email}`}
      title="Click to copy"
      className={className}
      style={{ minWidth: minW }}
    >
      <span className="relative inline-block">
        <span ref={textRef} className="inline-block origin-left whitespace-nowrap">
          {shown}
        </span>
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{ opacity: 0 }}
          className="pointer-events-none absolute left-0 top-0"
        />
      </span>
      <span aria-live="polite" className="sr-only">
        {copied ? "Email copied to clipboard" : ""}
      </span>
    </button>
  );
}
