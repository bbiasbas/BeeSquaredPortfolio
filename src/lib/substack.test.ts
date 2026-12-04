// @vitest-environment node
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getSubstackPosts, parseFeed } from "./substack";

const fixture = (name: string) => readFileSync(new URL(`./__fixtures__/${name}`, import.meta.url), "utf8");

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const html = "<!doctype html><html><head><title>Oops</title></head><body><p>Not a feed</p></body></html>";

describe("parseFeed", () => {
  it("returns two posts newest first with cover and excerpt", () => {
    const posts = parseFeed(fixture("feed-two-posts.xml"));
    expect(posts.map((p) => p.title)).toEqual(["Newer post", "Older post"]);
    expect(posts[0].coverImage).toContain("substackcdn.com");
    expect(posts[0].excerpt).toBe("Hello world again.");
    expect(posts[0].date).toBe("2025-06-10T09:00:00.000Z");
    expect(posts[1].coverImage).toBeNull();
    expect(posts[1].excerpt).toBe("No cover here & no fuss.");
  });

  it("keeps covers on allow-listed hosts and drops others", () => {
    const item = (url: string) =>
      `<rss><channel><item><title>T</title><link>https://x.test/p</link><pubDate>Tue, 10 Jun 2025 09:00:00 GMT</pubDate><enclosure url="${url}"/></item></channel></rss>`;
    const s3 = "https://substack-post-media.s3.amazonaws.com/public/images/a.jpg";
    expect(parseFeed(item(s3))[0].coverImage).toBe(s3);
    expect(parseFeed(item("https://evil.example.com/x.jpg"))[0].coverImage).toBeNull();
    expect(parseFeed(item("http://substackcdn.com/x.jpg"))[0].coverImage).toBeNull();
    expect(parseFeed(item("not a url"))[0].coverImage).toBeNull();
  });

  it("returns [] for an HTML page", () => {
    expect(parseFeed(html)).toEqual([]);
  });

  it("returns [] for empty channel", () => {
    expect(parseFeed(fixture("feed-empty.xml"))).toEqual([]);
  });
});

describe("getSubstackPosts", () => {
  it("returns [] when fetch rejects", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("offline")));
    expect(await getSubstackPosts()).toEqual([]);
  });

  it("returns [] on 500", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("nope", { status: 500 })));
    expect(await getSubstackPosts()).toEqual([]);
  });

  it("returns [] on a 200 that is not RSS", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(html, { status: 200 })));
    expect(await getSubstackPosts()).toEqual([]);
  });

  it("returns [] when the feed hangs, via a 5s abort", async () => {
    const timeout = AbortSignal.timeout.bind(AbortSignal);
    const spy = vi.spyOn(AbortSignal, "timeout").mockImplementation(() => timeout(10));
    // Like a host that accepts the connection and never answers: settles only when aborted.
    const hang = (_url: string, init?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => init?.signal?.addEventListener("abort", () => reject(init.signal?.reason)));
    vi.stubGlobal("fetch", vi.fn(hang));
    expect(await getSubstackPosts()).toEqual([]);
    expect(spy).toHaveBeenCalledWith(5000);
  }, 1000);
});
