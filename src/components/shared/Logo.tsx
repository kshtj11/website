import clsx from "clsx";
import { site } from "@/content/site";

/**
 * PLACEHOLDER mark until the real logo exists: the monogram on a square of the brand gradient.
 * Replace the inner markup with an <svg> (or <img src="/logo.svg">) later; sizing comes from className.
 */
export default function Logo({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={clsx("inline-flex aspect-square items-center justify-center rounded-md", className)}
      style={{ background: "var(--brand-gradient)" }}
    >
      <span className="text-[0.6em] font-bold leading-none text-white">{site.monogram}</span>
    </span>
  );
}
