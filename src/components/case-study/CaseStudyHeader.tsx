"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import Logo from "../shared/Logo";

/**
 * Case-study top bar: logo + "Work / Project" breadcrumb. Sticky on desktop; once the page has
 * scrolled it gets a white backing and a hairline so it reads over images.
 */
export default function CaseStudyHeader({
  sectionLabel,
  sectionHref,
  title,
}: {
  sectionLabel: string;
  sectionHref: string;
  title: string;
}) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div
      className={clsx(
        "z-30 flex w-full shrink-0 items-center gap-3 border-b px-16 py-5 transition-colors duration-200 max-md:px-6 md:sticky md:top-0",
        scrolled ? "border-[var(--line)] bg-white/95" : "border-transparent bg-transparent",
      )}
    >
      <Link href="/" aria-label="Home" className="transition-opacity hover:opacity-80">
        <Logo className="size-8 text-[20px]" />
      </Link>
      <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 t-label">
        <Link href={sectionHref} className="text-[var(--ink-subtle)] transition-colors hover:text-[var(--ink-body)]">
          {sectionLabel}
        </Link>
        <span className="text-zinc-300">/</span>
        <span className="text-[var(--ink-body)]">{title}</span>
      </nav>
    </div>
  );
}
