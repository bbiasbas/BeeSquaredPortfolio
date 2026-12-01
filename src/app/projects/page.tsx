import type { Metadata } from "next";
import { ProjectCard } from "@/components/project-card";
import { getProjects } from "@/lib/content/projects";

export const metadata: Metadata = { title: "Projects — bee-squared" };

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <main className="mx-auto w-full max-w-[1440px] px-6 pb-[clamp(6rem,4rem+6vw,10rem)] pt-16">
      <h1 className="max-w-[14ch] text-display font-medium [font-stretch:112%]">
        Data analysis <em className="font-serif font-normal [font-stretch:100%]">projects</em>
      </h1>
      <p className="mt-8 max-w-[60ch] font-serif text-lg leading-[1.6]">
        {projects.length} case {projects.length === 1 ? "study" : "studies"}, newest first. Each one sets out the question, the data, the method and what
        it found.
      </p>
      <ol className="mt-16 border-t border-border md:mt-24">
        {projects.map((project, i) => (
          // Numbered oldest first, so a project keeps its number as new ones arrive.
          <ProjectCard key={project.slug} project={project} number={String(projects.length - i).padStart(2, "0")} />
        ))}
      </ol>
    </main>
  );
}
