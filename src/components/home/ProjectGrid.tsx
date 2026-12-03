"use client";

import { useCallback } from "react";
import { useRouter } from "next/navigation";
import type { Project } from "@/content/types";
import { projectHref } from "@/content/projects";
import ProjectCard from "./ProjectCard";

/**
 * Card grid: 1 column on tablet/small laptops, 2 columns from 1280px (gap-6, px-16); mobile stacks (gap-8, px-6).
 * Every click opens the full case-study page (side rail + sections). PreviewModal is kept but unused.
 */
export default function ProjectGrid({ projects }: { projects: Project[] }) {
  const router = useRouter();
  const handleOpen = useCallback((project: Project) => router.push(projectHref(project)), [router]);

  return (
    <>
      <div className="relative hidden w-full shrink-0 grid-cols-1 gap-6 px-16 pb-2 pt-2.5 md:grid xl:grid-cols-2">
        {projects.map((p, i) => (
          <ProjectCard key={p.slug} project={p} onOpen={handleOpen} index={Math.floor(i / 2)} />
        ))}
      </div>
      <div className="relative flex w-full shrink-0 flex-col gap-8 px-6 py-4 md:hidden">
        {projects.map((p, i) => (
          <ProjectCard key={p.slug} project={p} onOpen={handleOpen} index={i} />
        ))}
      </div>
    </>
  );
}
