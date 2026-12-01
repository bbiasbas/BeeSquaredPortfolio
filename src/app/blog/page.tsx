import type { Metadata } from "next";
import { PostCard } from "@/components/post-card";
import { getSubstackPosts } from "@/lib/substack";

export const metadata: Metadata = { title: "Blog" };
export const revalidate = 3600;

export default async function BlogPage() {
  const posts = await getSubstackPosts();

  return (
    <main id="main" className="mx-auto w-full max-w-[1440px] px-6 pb-[clamp(6rem,4rem+6vw,10rem)] pt-16">
      <h1 className="max-w-[14ch] text-display font-medium [font-stretch:112%]">
        Notes on <em className="font-serif font-normal [font-stretch:100%]">data</em>
      </h1>
      <p className="mt-8 max-w-[60ch] font-serif text-lg leading-[1.6]">
        Write-ups on the methods and questions behind the projects, published on Substack. Subscribe to get new posts by email.
      </p>
      {/* Substack's form keeps its own white chrome, so it hangs matted in a hairline frame like a loaned print. */}
      <div className="mt-12 max-w-[480px]">
        {/* A focused iframe draws no ring of its own, so the frame shows it. */}
        <div className="border border-border bg-bg p-4 focus-within:outline-2 focus-within:outline-offset-[3px] focus-within:outline-accent">
          <iframe
            src="https://bsquaredanalysis.substack.com/embed"
            title="Subscribe to the bee-squared newsletter on Substack"
            loading="lazy"
            width="446"
            height="220"
            className="block w-full border-0"
          />
        </div>
        <a
          href="https://bsquaredanalysis.substack.com/subscribe"
          className="mt-2 inline-block py-2 underline decoration-border underline-offset-4 hover:text-accent hover:decoration-accent"
        >
          Subscribe on Substack
        </a>
      </div>
      {posts.length > 0 ? (
        <ol className="mt-16 border-t border-border md:mt-24">
          {posts.map((post) => (
            <PostCard key={post.url} post={post} />
          ))}
        </ol>
      ) : (
        <section className="mt-16 border-t border-border pt-8 md:mt-24">
          <h2 className="text-2xl font-medium leading-tight tracking-tight md:text-4xl [font-stretch:112%]">Posts coming soon</h2>
          <p className="mt-3 max-w-[60ch] font-serif text-lg leading-[1.6]">
            The first write-up is on its way. Subscribe by email above, or on Substack, and it will arrive in your inbox.
          </p>
        </section>
      )}
    </main>
  );
}
