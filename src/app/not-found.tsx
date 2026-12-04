import Link from "next/link";

export default function NotFound() {
  return (
    <main id="main" className="mx-auto w-full max-w-[1440px] px-6 pb-[clamp(6rem,4rem+6vw,10rem)] pt-16">
      <h1 className="max-w-[14ch] text-display font-medium [font-stretch:112%]">No page at this address</h1>
      <p className="mt-8 max-w-[60ch] font-serif text-lg leading-[1.6]">
        The link may be out of date, or the page may have moved.
      </p>
      <p className="mt-8">
        <Link href="/projects" className="underline decoration-border underline-offset-4 hover:text-accent hover:decoration-accent">
          See all projects
        </Link>
      </p>
    </main>
  );
}
