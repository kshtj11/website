import Link from "next/link";
import { navTabs, site } from "@/content/site";
import { Reveal } from "../shared/Reveal";
import { ArrowUpRight } from "../shared/icons";

const LINK = "t-label text-[var(--ink-subtle)] transition-colors hover:text-[var(--brand-accent)]";

/**
 * Footer (placeholder until it's redesigned): hairline, then three columns —
 * who (name + role) · pages · contact (email + socials) — and a small sign-off line.
 * Stacks on mobile.
 */
export default function Footer() {
  return (
    <footer className="w-full shrink-0 px-16 pb-10 pt-16 max-md:px-6 max-md:pb-14">
      <Reveal className="flex w-full flex-col gap-8">
        <div className="rule" />
        <div className="grid w-full gap-8 md:grid-cols-[2fr_1fr_1fr]">
          <div className="flex flex-col gap-1">
            <p className="t-strong text-[var(--ink-strong)]">{site.fullName}</p>
            <p className="t-card text-[var(--ink-subtle)]">{site.role}</p>
          </div>

          <nav aria-label="Pages" className="flex flex-col items-start gap-2">
            {navTabs.map((t) => (
              <Link key={t.id} href={t.href} className={LINK}>
                {t.label}
              </Link>
            ))}
          </nav>

          <div className="flex flex-col items-start gap-2">
            <a href={`mailto:${site.email}`} className="group inline-flex items-center gap-1 t-label text-[var(--ink)] transition-colors hover:text-[var(--brand-accent)]">
              {site.email}
              <ArrowUpRight className="opacity-0 transition-opacity group-hover:opacity-100" />
            </a>
            {site.socials.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={LINK}>
                {s.label}
              </a>
            ))}
          </div>
        </div>
        <p className="t-caption text-[var(--ink-subtle)]">
          © {new Date().getFullYear()} {site.fullName} · Designed in Figma, built with Next.js
        </p>
      </Reveal>
    </footer>
  );
}
