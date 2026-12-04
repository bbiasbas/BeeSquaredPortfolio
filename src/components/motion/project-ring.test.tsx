import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RingProject } from "@/lib/content/ring";
import { fillRing, RING_GAP, ringRadius } from "./fill-ring";
import { ProjectRing } from "./project-ring";

// Counts chart renders, to show a card face isn't redrawn when the ring re-renders.
const charts = vi.hoisted(() => ({ renders: 0 }));
vi.mock("recharts", async (importOriginal) => {
  const actual = await importOriginal<typeof import("recharts")>();
  const Counted = (props: Parameters<typeof actual.ResponsiveContainer>[0]) => {
    charts.renders++;
    return <actual.ResponsiveContainer {...props} />;
  };
  return { ...actual, ResponsiveContainer: Counted };
});

function project(n: number, title: string): RingProject {
  return {
    slug: `placeholder-${n}`,
    number: String(n).padStart(2, "0"),
    title,
    overview: `Overview ${n}`,
    placeholder: true,
    color: { light: "#1f5fbf", dark: "#7fb0ff" },
    chart: {
      kind: "bar",
      x: "month",
      y: "orders",
      title: "Orders per month",
      rows: [
        { month: "Jan", orders: 3 },
        { month: "Feb", orders: 5 },
      ],
    },
  };
}

const two = [project(1, "Placeholder Project One"), project(2, "Placeholder Project Two")];

function mockMedia(matching: string[] = []) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: matching.includes(query),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

class NoopResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

const ring = (container: HTMLElement) => container.firstElementChild as HTMLElement;

describe("fillRing", () => {
  it("repeats items until there are at least `min`, marking only the first round real", () => {
    const filled = fillRing(["a", "b"], 6);
    expect(filled).toHaveLength(6);
    expect(filled.map((f) => f.item)).toEqual(["a", "b", "a", "b", "a", "b"]);
    expect(filled.map((f) => f.repeat)).toEqual([false, false, true, true, true, true]);
    expect(new Set(filled.map((f) => f.key)).size).toBe(6);
  });

  it("makes no repeats once there are enough items", () => {
    const seven = ["a", "b", "c", "d", "e", "f", "g"];
    const filled = fillRing(seven, 6);
    expect(filled).toHaveLength(7);
    expect(filled.every((f) => !f.repeat)).toBe(true);
  });

  it("returns nothing for no items", () => {
    expect(fillRing([], 6)).toEqual([]);
  });
});

describe("ringRadius", () => {
  const chord = (r: number, n: number) => 2 * r * Math.sin(Math.PI / n);

  it("keeps the base radius for six slots, at both sizes", () => {
    expect(ringRadius(460, 400, 6)).toBe(460);
    expect(ringRadius(280, 260, 6)).toBe(280);
  });

  it("grows so neighbours never touch once there are more slots (10)", () => {
    for (const [base, width] of [
      [460, 400],
      [280, 260],
    ]) {
      const r = ringRadius(base, width, 10);
      expect(r).toBeGreaterThan(base);
      expect(chord(r, 10)).toBeGreaterThanOrEqual(width + RING_GAP - 1e-9);
    }
  });

  it("fixes the reported cases: 8 wide and 7 narrow slots", () => {
    expect(chord(ringRadius(460, 400, 8), 8)).toBeGreaterThanOrEqual(400 + RING_GAP - 1e-9);
    expect(chord(ringRadius(280, 260, 7), 7)).toBeGreaterThanOrEqual(260 + RING_GAP - 1e-9);
  });
});

describe("ProjectRing", () => {
  beforeEach(() => {
    mockMedia();
    vi.stubGlobal("ResizeObserver", NoopResizeObserver);
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("renders nothing without projects", () => {
    const { container } = render(<ProjectRing projects={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it("exposes one button per real project, named by its title", () => {
    render(<ProjectRing projects={two} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(2);
    expect(buttons[0]).toHaveAccessibleName("Placeholder Project One");
    expect(buttons[1]).toHaveAccessibleName("Placeholder Project Two");
    expect(buttons[0]).toHaveTextContent("No. 01");
    expect(buttons[0]).toHaveClass("project-tint", "border-border", "bg-bg");
    expect(buttons[0].style.getPropertyValue("--tint-light")).toBe("#1f5fbf");
    expect(buttons[0].style.getPropertyValue("--tint-dark")).toBe("#7fb0ff");
  });

  it("hides repeats from assistive tech and the Tab order", () => {
    const { container } = render(<ProjectRing projects={two} />);
    const all = Array.from(container.querySelectorAll("button"));
    expect(all).toHaveLength(6);
    const repeats = all.filter((b) => b.getAttribute("aria-hidden") === "true");
    expect(repeats).toHaveLength(4);
    for (const r of repeats) expect(r.tabIndex).toBe(-1);
    // What Tab can reach: only the two real cards, in ring order.
    const tabbable = all.filter((b) => b.tabIndex >= 0);
    expect(tabbable.map((b) => b.textContent)).toEqual([
      expect.stringContaining("Placeholder Project One"),
      expect.stringContaining("Placeholder Project Two"),
    ]);
  });

  // A real pointer click: down, up, then the browser's click (detail 1).
  const press = (el: Element, x0: number, x1 = x0) => {
    fireEvent.pointerDown(el, { clientX: x0, clientY: 0, button: 0, pointerId: 1 });
    if (x1 !== x0) fireEvent.pointerMove(el, { clientX: x1, clientY: 0, button: 0, pointerId: 1 });
    fireEvent.pointerUp(el, { clientX: x1, clientY: 0, button: 0, pointerId: 1 });
    fireEvent.click(el, { detail: 1 });
  };

  it("opens a card on a press that doesn't move", () => {
    const { container } = render(<ProjectRing projects={two} />);
    press(screen.getByRole("button", { name: "Placeholder Project Two" }), 10);
    expect(ring(container)).toHaveAttribute("data-open-slug", "placeholder-2");
    expect(ring(container)).toHaveAttribute("data-paused", "true");
  });

  it("doesn't open a card when the press ends a drag (Review Focus 1), and the next click does", () => {
    const { container } = render(<ProjectRing projects={two} />);
    const card = screen.getByRole("button", { name: "Placeholder Project One" });
    press(card, 0, 40);
    expect(ring(container)).not.toHaveAttribute("data-open-slug");
    press(card, 40);
    expect(ring(container)).toHaveAttribute("data-open-slug", "placeholder-1");
  });

  it("still opens when the press jitters less than 5px", () => {
    const { container } = render(<ProjectRing projects={two} />);
    press(screen.getByRole("button", { name: "Placeholder Project One" }), 0, 3);
    expect(ring(container)).toHaveAttribute("data-open-slug", "placeholder-1");
  });

  it("opens a repeated card's project with a pointer", () => {
    const { container } = render(<ProjectRing projects={two} />);
    press(container.querySelectorAll("button")[5], 5); // third round, project two, facing front-left
    expect(ring(container)).toHaveAttribute("data-open-slug", "placeholder-2");
  });

  it("opens on a click with no pointer press (keyboard, voice control, switch access)", () => {
    const { container, unmount } = render(<ProjectRing projects={two} />);
    fireEvent.click(screen.getByRole("button", { name: "Placeholder Project One" }), { detail: 0 });
    expect(ring(container)).toHaveAttribute("data-open-slug", "placeholder-1");
    unmount();
    const again = render(<ProjectRing projects={two} />);
    fireEvent.click(screen.getByRole("button", { name: "Placeholder Project Two" }), { detail: 1 });
    expect(ring(again.container)).toHaveAttribute("data-open-slug", "placeholder-2");
  });

  it("hides card backs and takes no pointer events on cards facing away", () => {
    const { container } = render(<ProjectRing projects={two} />);
    const cards = container.querySelectorAll("button");
    expect(cards[0].style.backfaceVisibility).toBe("hidden");
    expect(cards[0].style.transform).toBe("rotateY(0deg) translateZ(280px)");
    expect(cards[0].style.pointerEvents).toBe("");
    expect(cards[0].style.opacity).toBe("1");
    expect(cards[3].style.pointerEvents).toBe("none"); // 180deg: straight behind
  });

  it("pauses while a card has keyboard focus (Review Focus 2)", () => {
    const { container } = render(<ProjectRing projects={two} />);
    expect(ring(container)).toHaveAttribute("data-paused", "false");
    const card = screen.getByRole("button", { name: "Placeholder Project One" });
    fireEvent.keyDown(document, { key: "Tab" });
    act(() => card.focus());
    expect(ring(container)).toHaveAttribute("data-paused", "true");
    act(() => card.blur());
    expect(ring(container)).toHaveAttribute("data-paused", "false");
  });

  it("doesn't pause for focus that follows a pointer (e.g. returned after a mouse-closed modal)", () => {
    const { container } = render(<ProjectRing projects={two} />);
    fireEvent.pointerDown(document.body, { button: 0, pointerId: 2 });
    act(() => screen.getByRole("button", { name: "Placeholder Project One" }).focus());
    expect(ring(container)).toHaveAttribute("data-paused", "false");
  });

  it("turns a keyboard-focused card to the front", () => {
    mockMedia(["(prefers-reduced-motion: reduce)"]); // the turn is instant, no spring to wait for
    const six = [1, 2, 3, 4, 5, 6].map((n) => project(n, `Project ${n}`));
    const { container } = render(<ProjectRing projects={six} />);
    const cards = container.querySelectorAll("button");
    expect(cards[3].style.pointerEvents).toBe("none");
    fireEvent.keyDown(document, { key: "Tab" });
    act(() => cards[3].focus());
    expect(cards[3].style.pointerEvents).toBe("");
    expect(cards[3].style.opacity).toBe("1");
    expect(cards[0].style.pointerEvents).toBe("none");
  });

  it("pauses on mouse hover, not on touch", () => {
    const { container } = render(<ProjectRing projects={two} />);
    const card = screen.getByRole("button", { name: "Placeholder Project One" });
    fireEvent.pointerEnter(card, { pointerType: "touch" });
    expect(ring(container)).toHaveAttribute("data-paused", "false");
    fireEvent.pointerEnter(card, { pointerType: "mouse" });
    expect(ring(container)).toHaveAttribute("data-paused", "true");
    fireEvent.pointerLeave(card, { pointerType: "mouse" });
    expect(ring(container)).toHaveAttribute("data-paused", "false");
  });

  it("sizes cards 260×240 below md and 400×320 at md, the root 2r + w by h + 80", () => {
    const { container, unmount } = render(<ProjectRing projects={two} />);
    const card = container.querySelector("button")!;
    expect([card.style.width, card.style.height]).toEqual(["260px", "240px"]);
    expect([ring(container).style.width, ring(container).style.height]).toEqual(["820px", "320px"]);
    unmount();
    mockMedia(["(min-width: 768px)"]);
    const wide = render(<ProjectRing projects={two} />);
    const wideCard = wide.container.querySelector("button")!;
    expect([wideCard.style.width, wideCard.style.height]).toEqual(["400px", "320px"]);
    expect([ring(wide.container).style.width, ring(wide.container).style.height]).toEqual(["1320px", "400px"]);
  });

  it("autoplays unless reduced motion is asked for", () => {
    const { container, unmount } = render(<ProjectRing projects={two} />);
    expect(ring(container)).toHaveAttribute("data-autoplay", "true");
    unmount();
    mockMedia(["(prefers-reduced-motion: reduce)"]);
    const again = render(<ProjectRing projects={two} />);
    expect(ring(again.container)).toHaveAttribute("data-autoplay", "false");
  });

  it("pushes cards out and widens the root when there are more slots than the base radius fits", () => {
    const ten = Array.from({ length: 10 }, (_, i) => project(i + 1, `Project ${i + 1}`));
    const { container } = render(<ProjectRing projects={ten} />);
    const r = ringRadius(280, 260, 10);
    expect(container.querySelector("button")!.style.transform).toBe(`rotateY(0deg) translateZ(${r}px)`);
    expect(ring(container).style.width).toBe(`${2 * r + 260}px`);
    expect(ring(container).style.height).toBe("320px"); // reserved height unchanged
  });

  // A manual rAF: the ring's loop only advances when the test runs a frame.
  function manualFrames() {
    let queue = new Map<number, FrameRequestCallback>();
    let next = 0;
    const cancel = vi.fn((id: number) => queue.delete(id));
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => (queue.set(++next, cb), next));
    vi.stubGlobal("cancelAnimationFrame", cancel);
    const run = (time: number) =>
      act(() => {
        const now = queue;
        queue = new Map();
        now.forEach((cb) => cb(time));
      });
    return { run, cancel, pending: () => queue.size };
  }

  it("doesn't whip round after a long gap between frames (a hidden tab)", async () => {
    const frames = manualFrames();
    const { container } = render(<ProjectRing projects={two} />);
    const cards = container.querySelectorAll("button");
    frames.run(0);
    frames.run(16);
    // 20s away: unclamped, the target would move 180° and the front card end up behind.
    frames.run(20_016);
    for (let t = 1; t <= 5; t++) frames.run(20_016 + t * 1000);
    // Watch the spring settle (it runs on real frames): the front card must never swing away.
    let lowest = 1;
    for (let k = 0; k < 16; k++) {
      await new Promise((r) => setTimeout(r, 50));
      lowest = Math.min(lowest, Number(cards[0].style.opacity));
    }
    expect(lowest).toBeGreaterThan(0.95);
    expect(cards[3].style.pointerEvents).toBe("none");
  });

  it("stops the frame loop while the ring is scrolled out of view", () => {
    let report: (visible: boolean) => void = () => {};
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb: IntersectionObserverCallback) {
          report = (visible) => cb([{ isIntersecting: visible } as IntersectionObserverEntry], this as never);
        }
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    const frames = manualFrames();
    const { container } = render(<ProjectRing projects={two} />);
    expect(frames.pending()).toBe(1);
    act(() => report(false));
    expect(frames.cancel).toHaveBeenCalled();
    frames.run(0);
    expect(frames.pending()).toBe(0);
    expect(ring(container)).toHaveAttribute("data-in-view", "false");
    act(() => report(true));
    expect(frames.pending()).toBe(1);
  });

  it("doesn't redraw the card charts when the ring re-renders (hover)", () => {
    render(<ProjectRing projects={two} />);
    const before = charts.renders;
    expect(before).toBeGreaterThanOrEqual(6);
    const card = screen.getByRole("button", { name: "Placeholder Project One" });
    fireEvent.pointerEnter(card, { pointerType: "mouse" });
    fireEvent.pointerLeave(card, { pointerType: "mouse" });
    expect(charts.renders).toBe(before);
  });
});
