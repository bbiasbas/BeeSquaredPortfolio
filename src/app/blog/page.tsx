import type { Metadata } from "next";
import { PostCard } from "@/components/post-card";
import { getSubstackPosts } from "@/lib/substack";

export const metadata: Metadata = { title: "Blog — bee-squared" };
export const revalidate = 3600;

export default async function BlogPage() {
  const posts = await getSubstackPosts();

  return (
    <main className="mx-auto w-full max-w-[1440px] px-6 pb-[clamp(6rem,4rem+6vw,10rem)] pt-16">
      <h1 className="max-w-[14ch] text-display font-medium [font-stretch:112%]">
        Notes on <em className="font-serif font-normal [font-stretch:100%]">data</em>
      </h1>
      <p className="mt-8 max-w-[60ch] font-serif text-lg leading-[1.6]">
        Write-ups on the methods and questions behind the projects, published on Substack. Subscribe to get new posts by email.
      </p>
      <div className="mt-12 max-w-[480px] border border-border">
        <iframe
          src="https://bsquaredanalysis.substack.com/embed"
          title="Subscribe to the bee-squared newsletter on Substack"
          loading="lazy"
          width="480"
          height="320"
          className="block w-full border-0"
        />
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
            The first write-up is on its way. Subscribe above and it will arrive in your inbox.
          </p>
        </section>
      )}
    </main>
  );
}
