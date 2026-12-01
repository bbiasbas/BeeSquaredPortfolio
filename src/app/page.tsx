import type { ComponentProps } from "react";
import Link from "next/link";
import { Chart } from "@/components/mdx-components";
import { ProjectCard } from "@/components/project-card";
import { getProjects, heroChartProps } from "@/lib/content/projects";

const number = "text-sm font-medium tabular-nums tracking-[0.02em] text-muted [font-stretch:125%]";
const heading = "mt-4 text-3xl font-medium leading-tight tracking-tight [font-stretch:112%] md:text-4xl";
const link = "inline-block py-2 underline decoration-border underline-offset-4 hover:text-accent hover:decoration-accent";
const sectionGap = "mt-[clamp(6rem,4rem+6vw,10rem)]";

export default async function Home() {
  const projects = await getProjects();
  const lead = projects[0];
  const plate = lead && heroChartProps(lead);
  // Numbered oldest first, matching the projects index.
  const numberOf = (i: number) => String(projects.length - i).padStart(2, "0");

  return (
    <main id="main" className="mx-auto w-full max-w-[1440px] px-6 pb-[clamp(6rem,4rem+6vw,10rem)] pt-16">
      <section className="grid gap-x-6 gap-y-12 md:grid-cols-12">
        <div className="md:col-span-5">
          <h1 className="text-display font-medium [font-stretch:112%] md:text-[length:min(6.5vw,7.5rem)]">
            Data analysis from question to <em className="font-serif font-normal [font-stretch:100%]">finding</em>
          </h1>
          <p className="mt-8 max-w-[44ch] font-serif text-lg leading-[1.6]">
            Case studies that show the whole job: the question, the data, the method and what it found, with the code for each.
          </p>
        </div>

        {lead && (
          <div className="md:col-span-7">
            {/* The plate: the lead project's hero chart. */}
            {plate && <Chart {...(plate as ComponentProps<typeof Chart>)} />}
            {/* The wall label. */}
            <div className="mt-8 max-w-md text-sm">
              <p className={number}>{numberOf(0)}</p>
              <h2 className="mt-2 text-2xl font-medium leading-tight tracking-tight [font-stretch:112%]">{lead.title}</h2>
              <p className="mt-3 font-serif text-lg leading-[1.6]">{lead.summary}</p>
              {lead.tags.includes("placeholder") && <p className="mt-2 text-muted">Placeholder study — synthetic data</p>}
              <dl className="mt-4 border-t border-border">
                {[
                  ["Medium", lead.tools.join(", ")],
                  ["Data", lead.dataSources.join(", ")],
                  ["Year", lead.date.slice(0, 4)],
                ].map(([term, value]) => (
                  <div key={term} className="grid grid-cols-[6rem_1fr] gap-4 border-b border-border py-3">
                    <dt className="text-muted">{term}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
              <Link href={`/projects/${lead.slug}`} className={`mt-4 text-base ${link}`}>
                Read the case study
              </Link>
            </div>
          </div>
        )}
      </section>

      <section aria-labelledby="works" className="mt-16 md:mt-24">
        <div className="flex flex-wrap items-end justify-between gap-x-6">
          <div>
            <p className={number}>01</p>
            <h2 id="works" className={heading}>
              Works
            </h2>
          </div>
          <Link href="/projects" className={link}>
            See all projects
          </Link>
        </div>
        <ol className="mt-8 border-t border-border">
          {projects.slice(0, 3).map((project, i) => (
            <ProjectCard key={project.slug} project={project} number={numberOf(i)} as="h3" />
          ))}
        </ol>
      </section>

      <div className={`${sectionGap} grid gap-x-6 gap-y-16 md:grid-cols-2`}>
        <section aria-labelledby="writing">
          <p className={number}>02</p>
          <h2 id="writing" className={heading}>
            Writing on <em className="font-serif font-normal [font-stretch:100%]">Substack</em>
          </h2>
          <p className="mt-4 max-w-[44ch] font-serif text-lg leading-[1.6]">
            Longer write-ups on the methods and questions behind the projects.
          </p>
          <Link href="/blog" className={`mt-4 ${link}`}>
            Read the blog
          </Link>
        </section>
        <section aria-labelledby="interests">
          <p className={number}>03</p>
          <h2 id="interests" className={heading}>
            Outside work
          </h2>
          <p className="mt-4 max-w-[44ch] font-serif text-lg leading-[1.6]">
            A rated list of hot sauces, with heat plotted against score, and photographs from games, runs and courts.
          </p>
          <Link href="/interests" className={`mt-4 ${link}`}>
            See hot sauce and sports
          </Link>
        </section>
      </div>
    </main>
  );
}
