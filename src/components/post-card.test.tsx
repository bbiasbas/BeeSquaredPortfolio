import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PostCard } from "./post-card";

describe("PostCard", () => {
  it('without cover or excerpt renders no img and no "undefined"', () => {
    const { container } = render(
      <ol>
        <PostCard post={{ title: "Bare post", url: "https://x.test/p", date: "2025-06-10T09:00:00.000Z", excerpt: null, coverImage: null }} />
      </ol>,
    );
    expect(screen.getByRole("link", { name: "Bare post" })).toBeInTheDocument();
    expect(container.querySelector("img")).toBeNull();
    expect(container.textContent).not.toContain("undefined");
  });
});
