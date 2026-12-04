import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const REQUIRED = [
  "--color-bg",
  "--color-fg",
  "--color-muted",
  "--color-accent",
  "--color-border",
  "--chart-1",
  "--chart-2",
  "--chart-3",
  "--chart-4",
  "--chart-5",
  "--chart-6",
  "--chart-axis",
  "--chart-grid",
];

type Rule = { path: string; vars: Record<string, string> };

// Minimal CSS walker: records every rule by its nesting path (at-rules included)
// and the custom properties declared directly inside it.
function parse(css: string): Rule[] {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const done: Rule[] = [];
  const open: { sel: string; rule: Rule }[] = [];
  let buf = "";
  const flush = (text: string) => {
    const rule = open.at(-1)?.rule;
    if (!rule) return;
    for (const decl of text.split(";")) {
      const d = decl.trim();
      const i = d.indexOf(":");
      if (d.startsWith("--") && i > 0) rule.vars[d.slice(0, i).trim()] = d.slice(i + 1).trim();
    }
  };
  for (const ch of src) {
    if (ch === "{") {
      const pieces = buf.split(";");
      const sel = pieces.pop()!.trim().replace(/\s+/g, " ");
      flush(pieces.join(";"));
      const path = [...open.map((o) => o.sel), sel].join(" > ");
      open.push({ sel, rule: { path, vars: {} } });
      buf = "";
    } else if (ch === "}") {
      flush(buf);
      done.push(open.pop()!.rule);
      buf = "";
    } else {
      buf += ch;
    }
  }
  return done;
}

const rules = parse(readFileSync(resolve(__dirname, "globals.css"), "utf8"));
const block = (path: string) => rules.find((r) => r.path === path)?.vars ?? {};

const light = block(":root");
const darkSystem = block('@media (prefers-color-scheme: dark) > :root:not([data-theme="light"])');
const darkChosen = block(':root[data-theme="dark"]');

describe("globals.css theme tokens", () => {
  it.each(REQUIRED)("%s is defined in the light block", (name) => {
    expect(light).toHaveProperty(name);
  });

  it.each(REQUIRED)("%s is defined in the dark block", (name) => {
    expect(darkChosen).toHaveProperty(name);
    expect(darkSystem).toHaveProperty(name);
  });

  it("system dark and chosen dark declare identical values", () => {
    expect(darkSystem).toEqual(darkChosen);
  });

  it("dark overrides every light token", () => {
    expect(Object.keys(darkChosen).sort()).toEqual(Object.keys(light).sort());
  });
});

// Components set --tint-light / --tint-dark inline; .project-tint picks one per theme.
const TINTED = ["--tint", "--chart-1"];
const tintLight = block(".project-tint");
const tintDarkSystem = block('@media (prefers-color-scheme: dark) > :root:not([data-theme="light"]) .project-tint');
const tintDarkChosen = block(':root[data-theme="dark"] .project-tint');

describe("globals.css project tint", () => {
  it.each(TINTED)("%s follows --tint-light in light and --tint-dark in both dark blocks", (name) => {
    expect(tintLight[name]).toBe("var(--tint-light)");
    expect(tintDarkSystem[name]).toBe("var(--tint-dark)");
    expect(tintDarkChosen[name]).toBe("var(--tint-dark)");
  });

  it("the tint blocks declare nothing else", () => {
    for (const b of [tintLight, tintDarkSystem, tintDarkChosen]) expect(Object.keys(b).sort()).toEqual([...TINTED].sort());
  });
});
