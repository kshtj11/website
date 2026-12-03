import Link from "next/link";
import type { Block, Project } from "@/content/types";
import { projectHref, projectsIn } from "@/content/projects";
import Footer from "../layout/Footer";
import TopBar from "../layout/TopBar";
import SideRail, { type RailGroup } from "../layout/SideRail";
import MediaFrame from "../shared/MediaFrame";
import { Reveal } from "../shared/Reveal";
import Blocks from "./Blocks";
import CaseStudyHero from "./CaseStudyHero";

const SECTION = "flex w-full scroll-mt-24 flex-col";

function slugify(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/** Splits the blocks into chapters at each sectionTitle. Blocks before the first title belong to the overview. */
function chapters(blocks: Block[] = []) {
  const intro: Block[] = [];
  const list: { id: string; label: string; blocks: Block[] }[] = [];
  for (const b of blocks) {
    if (b.type === "sectionTitle") list.push({ id: slugify(b.title) || `section-${list.length + 1}`, label: b.title, blocks: [b] });
    else if (list.length) list[list.length - 1].blocks.push(b);
    else intro.push(b);
  }
  return { intro, list };
}

function MoreProjects({ current }: { current: Project }) {
  const others = projectsIn(current.section).filter((p) => p.slug !== current.slug).slice(0, 2);
  if (!others.length) return null;
  return (
    <section id="more" data-rail-section className={`${SECTION} gap-6 pt-16`}>
      <div className="rule" />
      <p className="t-hero text-[var(--ink-subtle)]">More {current.section}</p>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {others.map((p, i) => (
          <Reveal key={p.slug} delay={i * 80}>
            <Link href={projectHref(p)} className="group flex flex-col gap-3">
              <div className="transition-transform duration-300 group-hover:scale-[0.99]">
                <MediaFrame src={p.cover} alt={p.title} placeholderLabel={p.cover ? undefined : "cover"} />
              </div>
              <p className="px-[13px] text-base leading-snug text-[var(--ink-strong)]">
                {p.title}
                <span className="text-[var(--ink-subtle)]"> • {p.year}</span>
              </p>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/**
 * Full-page case study, same shell as the tabs: sticky top bar (Work/Play tab lit) → side rail
 * (Overview · Gallery · one item per sectionTitle · More) + wide content column (≤1200px) → footer.
 */
export default function CaseStudyPage({ project }: { project: Project }) {
  const tab = project.section;
  const backHref = tab === "work" ? "/" : "/play/";
  const { intro, list } = chapters(project.blocks);
  const gallery = project.images?.length && project.caseStudyImages !== "blocks" ? project.images : null;
  const hasMore = projectsIn(tab).some((p) => p.slug !== project.slug);

  const items = [
    { id: "overview", label: "Overview" },
    ...(gallery ? [{ id: "gallery", label: "Gallery", count: gallery.length }] : []),
    ...list.map(({ id, label }) => ({ id, label })),
    ...(hasMore ? [{ id: "more", label: `More ${tab}` }] : []),
  ];
  const groups: RailGroup[] = items.map((s) => ({ id: s.id, label: s.label, sections: [s] }));

  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-white">
      <TopBar activeTab={tab} sticky />
      <SideRail
        groups={groups}
        label="Case study sections"
        className="max-w-[1200px] pt-4"
        header={
          // Back pill: same recipe as ProjectChip — brand tint at rest, solid brand on hover; arrow nudges left.
          <Link
            href={backHref}
            className="group inline-flex w-fit items-center gap-1.5 rounded-full bg-[var(--brand-accent-soft)] py-1.5 pl-2.5 pr-3.5 text-sm font-semibold text-[var(--brand-accent)] transition-colors duration-200 hover:bg-[var(--brand-accent)] hover:text-white"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-x-0.5">
              <path d="M8.5 3 4.5 7l4 4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {tab === "work" ? "All work" : "All play"}
          </Link>
        }
      >
        <section id="overview" data-rail-section className={SECTION}>
          <CaseStudyHero project={project} />
          {intro.length > 0 && <Blocks blocks={intro} />}
        </section>

        {gallery && (
          // Seamless stack: no gaps between slices, rounded outer corners only.
          <section id="gallery" data-rail-section className={`${SECTION} py-10`}>
            <div className="flex w-full flex-col overflow-hidden rounded-3xl">
              {gallery.map((img) => (
                <MediaFrame key={img.src} src={img.src} alt={img.alt} aspect={`${img.width}/${img.height}`} rounded="" />
              ))}
            </div>
          </section>
        )}

        {list.map((c) => (
          <section key={c.id} id={c.id} data-rail-section className={SECTION}>
            <Blocks blocks={c.blocks} />
          </section>
        ))}

        <MoreProjects current={project} />
      </SideRail>
      <Footer />
    </div>
  );
}
