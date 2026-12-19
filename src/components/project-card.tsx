import Link from "next/link";
import type { Project } from "@/lib/content/schemas";

/** One row of the checklist of works: number, title, medium and year, ruled by hairlines. */
export function ProjectCard({ project, number, as: Heading = "h2" }: { project: Project; number: string; as?: "h2" | "h3" }) {
  return (
    <li className="relative grid grid-cols-[4.5rem_1fr] gap-x-6 gap-y-2 border-b border-border py-8 md:grid-cols-[5rem_minmax(0,1fr)_minmax(0,16rem)_4rem]">
      <span className="whitespace-nowrap text-sm font-medium tabular-nums tracking-[0.02em] text-muted [font-stretch:125%]">No. {number}</span>
      <div>
        {/* Sized by level: as an h3 (Home, under h2s at heading scale) it steps down one size. */}
        <Heading className={`text-2xl font-medium leading-tight tracking-tight ${Heading === "h3" ? "md:text-3xl" : "md:text-4xl"}`}>
          {/* The ::after layer makes the whole row clickable; the link's name stays the title. */}
          <Link
            href={`/projects/${project.slug}`}
            className="underline-offset-8 after:absolute after:inset-0 hover:text-accent hover:underline"
          >
            {project.title}
          </Link>
        </Heading>
        <p className="mt-3 max-w-[60ch] font-serif text-lg leading-[1.6]">{project.summary}</p>
        {project.tags.includes("placeholder") && (
          <p className="mt-2 text-sm text-muted">Placeholder study — synthetic data</p>
        )}
      </div>
      <p className="col-start-2 text-sm text-muted md:col-start-auto">{project.tools.join(", ")}</p>
      <p className="col-start-2 text-sm tabular-nums text-muted md:col-start-auto md:text-right">
        <time dateTime={project.date}>{project.date.slice(0, 4)}</time>
      </p>
    </li>
  );
}
