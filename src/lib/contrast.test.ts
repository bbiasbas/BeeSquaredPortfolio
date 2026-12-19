// @vitest-environment node
import { describe, expect, it } from "vitest";
import { getProjects } from "./content/projects";
import { contrastRatio } from "./contrast";

const LIGHT_BG = "#f4f5f6";
const DARK_BG = "#121316";

describe("contrastRatio", () => {
  it("black on white is 21", () => {
    expect(contrastRatio("#000000", "#ffffff")).toBeCloseTo(21, 1);
  });
  it("identical colours are 1", () => {
    expect(contrastRatio(LIGHT_BG, LIGHT_BG)).toBe(1);
  });
});

describe("project colours", () => {
  it("every project colour has >= 3:1 against its theme background", async () => {
    for (const p of await getProjects()) {
      expect(contrastRatio(p.color.light, LIGHT_BG), `${p.slug} light`).toBeGreaterThanOrEqual(3);
      expect(contrastRatio(p.color.dark, DARK_BG), `${p.slug} dark`).toBeGreaterThanOrEqual(3);
    }
  });
});
