import type { Metadata } from "next";
import Image from "next/image";
import { getSportsGallery } from "@/lib/content/interests";
import { r2Url } from "@/lib/r2";

export const metadata: Metadata = { title: "Sports — bee-squared" };

export default function SportsPage() {
  const photos = getSportsGallery();

  return (
    <main className="mx-auto w-full max-w-[1440px] px-6 pb-[clamp(6rem,4rem+6vw,10rem)] pt-16">
      <h1 className="max-w-[14ch] text-display font-medium [font-stretch:112%]">
        Sports <em className="font-serif font-normal [font-stretch:100%]">gallery</em>
      </h1>
      <p className="mt-8 max-w-[60ch] font-serif text-lg leading-[1.6]">{photos.length} photographs, newest first.</p>
      <ul className="mt-16 grid gap-8 border-t border-border pt-8 sm:grid-cols-2 lg:grid-cols-3">
        {photos.map((p) => (
          <li key={p.file}>
            <figure>
              <Image
                src={r2Url(p.file)}
                alt={p.alt}
                width={p.width}
                height={p.height}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="h-auto w-full"
              />
              {p.caption ? <figcaption className="mt-2 text-muted">{p.caption}</figcaption> : null}
            </figure>
          </li>
        ))}
      </ul>
    </main>
  );
}
