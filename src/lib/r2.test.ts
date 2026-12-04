import { afterEach, describe, expect, it, vi } from "vitest";
import { r2Url } from "./r2";

afterEach(() => vi.unstubAllEnvs());

describe("r2Url", () => {
  it.each([
    ["https://m.test", "a/b.jpg"],
    ["https://m.test/", "a/b.jpg"],
    ["https://m.test", "/a/b.jpg"],
    ["https://m.test/", "/a/b.jpg"],
  ])("r2Url joins with single slash (%s + %s)", (base, file) => {
    vi.stubEnv("NEXT_PUBLIC_R2_BASE_URL", base);
    expect(r2Url(file)).toBe("https://m.test/a/b.jpg");
  });

  it("throws when unset in production", () => {
    vi.stubEnv("NEXT_PUBLIC_R2_BASE_URL", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(() => r2Url("a.jpg")).toThrow(/NEXT_PUBLIC_R2_BASE_URL/);
  });
});
