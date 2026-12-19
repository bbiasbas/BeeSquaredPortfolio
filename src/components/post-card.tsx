import Image from "next/image";
import type { SubstackPost } from "@/lib/substack";

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

/** One Substack post as a hairline-ruled row; the whole row opens the post on Substack. */
export function PostCard({ post }: { post: SubstackPost }) {
  return (
    <li className="relative grid grid-cols-1 gap-x-6 gap-y-3 border-b border-border py-8 md:grid-cols-[8rem_minmax(0,1fr)_12rem]">
      <p className="text-sm tabular-nums text-muted">
        <time dateTime={post.date}>{dateFormat.format(new Date(post.date))}</time>
      </p>
      <div>
        <h2 className="text-2xl font-medium leading-tight tracking-tight md:text-4xl">
          <a href={post.url} className="underline-offset-8 after:absolute after:inset-0 hover:text-accent hover:underline">
            {post.title}
          </a>
        </h2>
        {post.excerpt && <p className="mt-3 max-w-[60ch] font-serif text-lg leading-[1.6]">{post.excerpt}</p>}
      </div>
      {post.coverImage && (
        <Image src={post.coverImage} alt="" width={192} height={128} className="h-32 w-48 border border-border object-cover" />
      )}
    </li>
  );
}
