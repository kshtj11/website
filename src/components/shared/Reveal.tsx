"use client";

import { createElement, useEffect, useRef, type ReactNode } from "react";

/**
 * Fades its children up into place the first time they scroll into view.
 *   kind "block" (default): 16px rise, 450ms — images, cards, panels
 *   kind "text":            8px rise, 300ms — headings and copy
 * `delay` staggers siblings (ms). Styling lives in globals.css ([data-reveal]).
 */
export function Reveal({
  children,
  kind = "block",
  delay = 0,
  className,
  as = "div",
}: {
  children: ReactNode;
  kind?: "block" | "text";
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "span";
}) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const show = () => el.setAttribute("data-shown", "");
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        show();
        io.disconnect();
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return createElement(
    as,
    { ref, className, "data-reveal": kind, style: delay ? { transitionDelay: `${delay}ms` } : undefined },
    children,
  );
}
