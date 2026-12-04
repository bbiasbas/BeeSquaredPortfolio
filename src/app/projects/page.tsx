import type { Metadata } from "next";
import { ProjectCard } from "@/components/project-card";
import { ProjectRingMount } from "@/components/motion/project-ring-mount";
import { getProjects } from "@/lib/content/projects";
import { getRingProjects } from "@/lib/content/ring";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage() {
  const projects = await getProjects();
  const ring = await getRingProjects(projects);

  return (
    <main id="main" className="mx-auto w-full max-w-[1440px] px-6 pb-[clamp(6rem,4rem+6vw,10rem)] pt-16">
      <h1 className="max-w-[14ch] text-display font-medium [font-stretch:112%]">
        Data analysis <em className="font-serif font-normal [font-stretch:100%]">projects</em>
      </h1>
      <p className="mt-8 max-w-[60ch] font-serif text-lg leading-[1.6]">
        {projects.length} case {projects.length === 1 ? "study" : "studies"}, newest first. Each one sets out the question, the data, the method and what
        it found.
      </p>
      {ring.length > 0 && (
        // Reserves the ring's box (1320x400, 820x320 below md) so nothing shifts when it mounts; the ring is wider than the page, so it is centred and clipped.
        <div data-project-ring className="-mx-6 mt-16 flex h-[320px] justify-center md:mx-0 overflow-hidden noscript:hidden md:mt-24 md:h-[400px] [&>*]:shrink-0">
          <ProjectRingMount projects={ring} />
        </div>
      )}
      <ol className="mt-16 border-t border-border md:mt-24">
        {projects.map((project, i) => (
          // Numbered oldest first, so a project keeps its number as new ones arrive.
          <ProjectCard key={project.slug} project={project} number={String(projects.length - i).padStart(2, "0")} />
        ))}
      </ol>
    </main>
  );
}
