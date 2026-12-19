import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = { title: "About" };

const contacts = [
  { term: "Email", label: siteConfig.email, href: `mailto:${siteConfig.email}` },
  ...siteConfig.socials.map(({ label, href }) => ({ term: label, label: href.replace("https://", ""), href })),
];

export default function AboutPage() {
  return (
    <main id="main" className="mx-auto w-full max-w-[1440px] px-6 pb-[clamp(6rem,4rem+6vw,10rem)] pt-16">
      <h1 className="max-w-[14ch] text-display font-medium [font-stretch:112%]">
        About <em className="font-serif font-normal [font-stretch:100%]">bee-squared</em>
      </h1>
      <div className="mt-8 max-w-[60ch] space-y-6 font-serif text-lg leading-[1.6]">
        <p>
          bee-squared is where I publish my data analysis in full. Each project is a case study: the question, the data, the method,
          what it found and what I would do next, with the code beside it and the dataset where I can share it.
        </p>
        <p>Longer write-ups on method go out on Substack. Outside work I rate hot sauce and photograph sport.</p>
      </div>

      <section aria-labelledby="contact" className="mt-[clamp(6rem,4rem+6vw,10rem)] max-w-2xl">
        <p className="text-sm font-medium tabular-nums tracking-[0.02em] text-muted [font-stretch:125%]">01</p>
        <h2 id="contact" className="mt-4 text-3xl font-medium leading-tight tracking-tight [font-stretch:112%] md:text-4xl">
          Contact
        </h2>
        <dl className="mt-8 border-t border-border">
          {contacts.map(({ term, label, href }) => (
            <div key={href} className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 border-b border-border py-3">
              <dt className="py-2 text-sm text-muted">{term}</dt>
              <dd>
                {/* Long addresses wrap instead of pushing the page sideways at 320px. */}
                <a
                  href={href}
                  className="inline-block py-2 wrap-anywhere underline decoration-border underline-offset-4 hover:text-accent hover:decoration-accent"
                >
                  {label}
                </a>
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
