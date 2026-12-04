import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { RingProject } from "@/lib/content/ring";
import { fillRing } from "./fill-ring";
import { ProjectRing } from "./project-ring";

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

  it("opens a card on a press that doesn't move", () => {
    const { container } = render(<ProjectRing projects={two} />);
    const card = screen.getByRole("button", { name: "Placeholder Project Two" });
    fireEvent.pointerDown(card, { clientX: 10, clientY: 10, button: 0, pointerId: 1 });
    fireEvent.pointerUp(card, { clientX: 10, clientY: 10, button: 0, pointerId: 1 });
    expect(ring(container)).toHaveAttribute("data-open-slug", "placeholder-2");
    expect(ring(container)).toHaveAttribute("data-paused", "true");
  });

  it("doesn't open a card when the press ends a drag (Review Focus 1)", () => {
    const { container } = render(<ProjectRing projects={two} />);
    const card = screen.getByRole("button", { name: "Placeholder Project One" });
    fireEvent.pointerDown(card, { clientX: 0, clientY: 0, button: 0, pointerId: 1 });
    fireEvent.pointerMove(card, { clientX: 40, clientY: 0, button: 0, pointerId: 1 });
    fireEvent.pointerUp(card, { clientX: 40, clientY: 0, button: 0, pointerId: 1 });
    expect(ring(container)).not.toHaveAttribute("data-open-slug");
  });

  it("still opens when the press jitters less than 5px", () => {
    const { container } = render(<ProjectRing projects={two} />);
    const card = screen.getByRole("button", { name: "Placeholder Project One" });
    fireEvent.pointerDown(card, { clientX: 0, clientY: 0, button: 0, pointerId: 1 });
    fireEvent.pointerMove(card, { clientX: 3, clientY: 0, button: 0, pointerId: 1 });
    fireEvent.pointerUp(card, { clientX: 3, clientY: 0, button: 0, pointerId: 1 });
    expect(ring(container)).toHaveAttribute("data-open-slug", "placeholder-1");
  });

  it("opens a repeated card's project with a pointer", () => {
    const { container } = render(<ProjectRing projects={two} />);
    const repeat = container.querySelectorAll("button")[3]; // second round, project two
    fireEvent.pointerDown(repeat, { clientX: 5, clientY: 5, button: 0, pointerId: 1 });
    fireEvent.pointerUp(repeat, { clientX: 5, clientY: 5, button: 0, pointerId: 1 });
    expect(ring(container)).toHaveAttribute("data-open-slug", "placeholder-2");
  });

  it("opens with the keyboard (Enter/Space activate a button as a detail-0 click)", () => {
    const { container } = render(<ProjectRing projects={two} />);
    fireEvent.click(screen.getByRole("button", { name: "Placeholder Project One" }), { detail: 0 });
    expect(ring(container)).toHaveAttribute("data-open-slug", "placeholder-1");
  });

  it("ignores the click that follows a pointer press, so a drag can't open through it", () => {
    const { container } = render(<ProjectRing projects={two} />);
    fireEvent.click(screen.getByRole("button", { name: "Placeholder Project One" }), { detail: 1 });
    expect(ring(container)).not.toHaveAttribute("data-open-slug");
  });

  it("pauses while a card has focus (Review Focus 2)", () => {
    const { container } = render(<ProjectRing projects={two} />);
    expect(ring(container)).toHaveAttribute("data-paused", "false");
    const card = screen.getByRole("button", { name: "Placeholder Project One" });
    act(() => card.focus());
    expect(ring(container)).toHaveAttribute("data-paused", "true");
    act(() => card.blur());
    expect(ring(container)).toHaveAttribute("data-paused", "false");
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

  it("autoplays unless reduced motion is asked for", () => {
    const { container, unmount } = render(<ProjectRing projects={two} />);
    expect(ring(container)).toHaveAttribute("data-autoplay", "true");
    unmount();
    mockMedia(["(prefers-reduced-motion: reduce)"]);
    const again = render(<ProjectRing projects={two} />);
    expect(ring(again.container)).toHaveAttribute("data-autoplay", "false");
  });
});
