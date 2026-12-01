// @vitest-environment node
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getSubstackPosts, parseFeed } from "./substack";

const fixture = (name: string) => readFileSync(new URL(`./__fixtures__/${name}`, import.meta.url), "utf8");

afterEach(() => vi.unstubAllGlobals());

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
});
