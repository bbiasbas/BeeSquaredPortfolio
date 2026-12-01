import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Comments } from "@/components/comments";
import { mdxComponents } from "@/components/mdx-components";
import { getProject, getProjects } from "@/lib/content/projects";

export const dynamicParams = false;

export async function generateStaticParams() {
  return (await getProjects()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const project = await getProject((await params).slug);
  return project ? { title: `${project.title} — bee-squared`, description: project.summary } : {};
}

export default async function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  const { slug } = await params;
  const projects = await getProjects();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();
  const project = projects[index];
  // Numbered oldest first, matching the projects index.
  const number = String(projects.length - index).padStart(2, "0");

  const links = [
    { href: project.repoUrl, label: "Read the code" },
    project.liveUrl && { href: project.liveUrl, label: "See it live" },
    project.datasetUrl && { href: project.datasetUrl, label: "Download the dataset" },
  ].filter((l) => !!l);

  return (
    <main className="mx-auto w-full max-w-[1440px] px-6 pb-[clamp(6rem,4rem+6vw,10rem)] pt-16">
      <header className="grid gap-x-6 gap-y-10 md:grid-cols-12">
        <div className="md:col-span-8">
          <p className="text-sm font-medium tabular-nums tracking-[0.02em] text-muted [font-stretch:125%]">{number}</p>
          <h1 className="mt-4 text-display font-medium [font-stretch:112%]">{project.title}</h1>
          <p className="mt-8 max-w-[60ch] font-serif text-xl leading-[1.5]">{project.summary}</p>
        </div>
        {/* The wall label. */}
        <div className="self-end text-sm md:col-span-4">
          {project.tags.includes("placeholder") && <p className="text-muted">Placeholder study — synthetic data</p>}
          <dl className="mt-4 border-t border-border">
            {[
              ["Medium", project.tools.join(", ")],
              ["Data", project.dataSources.join(", ")],
              ["Year", project.date.slice(0, 4)],
            ].map(([term, value]) => (
              <div key={term} className="grid grid-cols-[6rem_1fr] gap-4 border-b border-border py-3">
                <dt className="text-muted">{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
            {links.map(({ href, label }) => (
              <li key={href}>
                <a
                  href={href}
                  rel="noopener noreferrer"
                  className="underline decoration-border underline-offset-4 hover:text-accent hover:decoration-accent"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </header>

      {/* Section labels hang in the left column from md up; everything else takes the reading column. */}
      <article className="mt-[clamp(6rem,4rem+6vw,10rem)] grid gap-y-6 [counter-reset:section] md:grid-cols-[12rem_minmax(0,70ch)] md:gap-x-12 md:[&>*]:col-start-2 [&>h2:not(:first-child)]:mt-16 md:[&>h2]:col-start-1 md:[&>h2:not(:first-child)+*]:mt-16">
        <MDXRemote source={project.body} components={mdxComponents} />
      </article>

      <div className="mt-[clamp(6rem,4rem+6vw,10rem)] max-w-[70ch] md:ml-[calc(12rem+3rem)]">
        <Comments term={project.slug} />
      </div>
    </main>
  );
}
