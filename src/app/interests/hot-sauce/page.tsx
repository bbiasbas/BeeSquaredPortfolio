import type { Metadata } from "next";
import { ScatterChart } from "@/components/charts";
import { getHotSauces } from "@/lib/content/interests";

export const metadata: Metadata = { title: "Hot sauce" };

export default function HotSaucePage() {
  const sauces = getHotSauces();

  return (
    <main id="main" className="mx-auto w-full max-w-[1440px] px-6 pb-[clamp(6rem,4rem+6vw,10rem)] pt-16">
      <h1 className="max-w-[14ch] text-display font-medium [font-stretch:112%]">
        Hot <em className="font-serif font-normal [font-stretch:100%]">sauce</em>
      </h1>
      <p className="mt-8 max-w-[60ch] font-serif text-lg leading-[1.6]">
        {sauces.length} sauces tried, best rated first. Heat and rating are both out of 10.
      </p>
      <div className="mt-12">
        <ScatterChart data={sauces} x="heat" y="rating" label="name" xLabel="Heat (1–10)" yLabel="Rating (1–10)" title="Heat vs rating" domain={[0, 10]} />
      </div>
      <ol className="mt-16 border-t border-border md:mt-24">
        {sauces.map((s) => (
          <li key={s.name} className="grid gap-2 border-b border-border py-6 md:grid-cols-[1fr_auto]">
            <div>
              <h2 className="text-xl font-medium [font-stretch:112%]">{s.name}</h2>
              <p className="text-muted">
                {s.maker} · {s.pepper}
                {s.scoville ? ` · ${s.scoville.toLocaleString("en-US")} SHU` : ""}
              </p>
              {s.notes ? <p className="mt-2 max-w-[60ch] font-serif leading-[1.6]">{s.notes}</p> : null}
            </div>
            <p className="font-sans text-sm tabular-nums md:text-right">
              Rating {s.rating}/10 · Heat {s.heat}/10
              <br />
              <span className="text-muted">Tried {s.tried}</span>
            </p>
          </li>
        ))}
      </ol>
    </main>
  );
}
