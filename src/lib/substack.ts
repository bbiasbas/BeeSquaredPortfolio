import { XMLParser } from "fast-xml-parser";

const FEED_URL = "https://bsquaredanalysis.substack.com/feed";

export type SubstackPost = {
  title: string;
  url: string;
  date: string;
  excerpt: string | null;
  coverImage: string | null;
};

/** Hosts next/image may load covers from; next.config.ts builds its remotePatterns from this. */
export const COVER_IMAGE_HOSTS = ["substackcdn.com", "substack-post-media.s3.amazonaws.com"];

function allowedCover(url: string): string | null {
  try {
    const u = new URL(url);
    return u.protocol === "https:" && COVER_IMAGE_HOSTS.includes(u.hostname) ? url : null;
  } catch {
    return null;
  }
}

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });

const text = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v).trim() : "");

// shortcut: decodes only the basic entities, upgrade if Substack starts sending numeric ones.
function toExcerpt(html: string): string | null {
  const plain = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
  return plain || null;
}

/** Newest-first posts from a Substack RSS document. Items without a title, link or valid date are skipped. */
export function parseFeed(xml: string): SubstackPost[] {
  const raw = parser.parse(xml)?.rss?.channel?.item;
  const items: Record<string, unknown>[] = raw ? [raw].flat() : [];
  const posts: SubstackPost[] = [];
  for (const item of items) {
    const title = text(item.title);
    const url = text(item.link);
    const time = new Date(text(item.pubDate)).getTime();
    if (!title || !url || Number.isNaN(time)) continue;
    const enclosure = item.enclosure as Record<string, unknown> | undefined;
    posts.push({
      title,
      url,
      date: new Date(time).toISOString(),
      excerpt: toExcerpt(text(item.description)),
      coverImage: allowedCover(text(enclosure?.["@_url"])),
    });
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date));
}

/** Latest posts, or [] if the feed is down, empty or malformed: the page must never fail on it. */
export async function getSubstackPosts(limit = 6): Promise<SubstackPost[]> {
  try {
    // A feed that accepts the connection and then hangs must not stall the static build (Next gives a page 60s).
    const res = await fetch(FEED_URL, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(5000) });
    if (!res.ok) return [];
    return parseFeed(await res.text()).slice(0, limit);
  } catch {
    return [];
  }
}
