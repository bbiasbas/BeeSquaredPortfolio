import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Interests — bee-squared" };

const interests = [
  { href: "/interests/hot-sauce", title: "Hot sauce", blurb: "Every bottle I have tried, rated, with heat plotted against score." },
  { href: "/interests/sports", title: "Sports", blurb: "Photographs from games, runs and courts." },
];

export default function InterestsPage() {
  return (
    <main className="mx-auto w-full max-w-[1440px] px-6 pb-[clamp(6rem,4rem+6vw,10rem)] pt-16">
      <h1 className="max-w-[14ch] text-display font-medium [font-stretch:112%]">
        Outside <em className="font-serif font-normal [font-stretch:100%]">work</em>
      </h1>
      <p className="mt-8 max-w-[60ch] font-serif text-lg leading-[1.6]">Two things I keep track of when I am not analysing data.</p>
      <ul className="mt-16 border-t border-border md:mt-24">
        {interests.map((i) => (
          <li key={i.href} className="border-b border-border">
            <Link href={i.href} className="block py-8 hover:text-accent">
              <h2 className="text-2xl font-medium leading-tight tracking-tight md:text-4xl [font-stretch:112%]">{i.title}</h2>
              <p className="mt-3 max-w-[60ch] font-serif text-lg leading-[1.6] text-muted">{i.blurb}</p>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
