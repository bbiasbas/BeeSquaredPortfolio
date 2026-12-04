import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MotionGlobalConfig } from "motion/react";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { RingProject } from "@/lib/content/ring";
import { ProjectRing } from "./project-ring";
import { ProjectRingModal } from "./project-ring-modal";

function project(n: number, title: string, placeholder = true): RingProject {
  return {
    slug: `placeholder-${n === 1 ? "one" : n}`,
    number: String(n).padStart(2, "0"),
    title,
    overview: `Overview of project ${n}.`,
    placeholder,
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

const one = project(1, "Placeholder Project One");
const two = [one, project(2, "Placeholder Project Two")];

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

const rect = (left: number, top: number, width: number, height: number) =>
  ({ left, top, width, height, x: left, y: top, right: left + width, bottom: top + height, toJSON() {} }) as DOMRect;

function origin() {
  const el = document.createElement("button");
  document.body.appendChild(el);
  const measure = vi.fn(() => rect(100, 200, 260, 320));
  el.getBoundingClientRect = measure;
  return { el, measure };
}

const backdrop = () => document.querySelector("[data-ring-backdrop]") as HTMLElement;
const ring = (container: HTMLElement) => container.firstElementChild as HTMLElement;

beforeAll(() => {
  MotionGlobalConfig.instantAnimations = true;
});
afterAll(() => {
  MotionGlobalConfig.instantAnimations = false;
});

beforeEach(() => {
  mockMedia();
  vi.stubGlobal("ResizeObserver", NoopResizeObserver);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
  document.body.style.overflow = "";
});

describe("ProjectRingModal", () => {
  it("is a modal dialog labelled by its title, with the number, overview, chart and link", () => {
    const { el } = origin();
    render(<ProjectRingModal project={one} originEl={el} onClose={() => {}} />);
    const dialog = screen.getByRole("dialog", { name: "Placeholder Project One" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("heading", { level: 2, name: "Placeholder Project One" })).toBeInTheDocument();
    expect(dialog).toHaveTextContent("No. 01");
    expect(dialog).toHaveTextContent("Overview of project 1.");
    expect(screen.getByRole("img", { name: "Orders per month" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "View the full project" })).toHaveAttribute(
      "href",
      "/projects/placeholder-one",
    );
  });

  it("notes placeholder studies only", () => {
    const { el } = origin();
    const { unmount } = render(<ProjectRingModal project={one} originEl={el} onClose={() => {}} />);
    expect(screen.getByText("Placeholder study — synthetic data")).toBeInTheDocument();
    unmount();
    render(<ProjectRingModal project={project(3, "Real", false)} originEl={el} onClose={() => {}} />);
    expect(screen.queryByText("Placeholder study — synthetic data")).not.toBeInTheDocument();
  });

  it("takes the project colour for the chart and the glow", () => {
    const { el } = origin();
    render(<ProjectRingModal project={one} originEl={el} onClose={() => {}} />);
    const tinted = screen.getByRole("dialog").closest(".project-tint") as HTMLElement;
    expect(tinted).not.toBeNull();
    expect(tinted.style.getPropertyValue("--tint-light")).toBe("#1f5fbf");
    expect(tinted.contains(backdrop())).toBe(true);
  });

  it("focuses Close on open and keeps Tab inside", () => {
    const { el } = origin();
    render(<ProjectRingModal project={one} originEl={el} onClose={() => {}} />);
    const close = screen.getByRole("button", { name: "Close" });
    expect(close).toHaveFocus();
    const dialog = screen.getByRole("dialog");
    const focusables = Array.from(
      dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'),
    );
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    expect(first).toBe(close);
    act(() => last.focus());
    fireEvent.keyDown(last, { key: "Tab" });
    expect(first).toHaveFocus();
    fireEvent.keyDown(first, { key: "Tab", shiftKey: true });
    expect(last).toHaveFocus();
  });

  it("closes on Escape and on a backdrop click, not on a click in the panel", async () => {
    const { el } = origin();
    const onClose = vi.fn();
    const { unmount } = render(<ProjectRingModal project={one} originEl={el} onClose={onClose} />);
    fireEvent.click(screen.getByRole("dialog"));
    fireEvent.click(screen.getByText("Overview of project 1."));
    await new Promise((r) => setTimeout(r, 50));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    unmount();

    const onClose2 = vi.fn();
    render(<ProjectRingModal project={one} originEl={el} onClose={onClose2} />);
    fireEvent.click(backdrop());
    await waitFor(() => expect(onClose2).toHaveBeenCalledTimes(1));
  });

  it("closes on the Close button", async () => {
    const { el } = origin();
    const onClose = vi.fn();
    render(<ProjectRingModal project={one} originEl={el} onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
  });

  it("locks page scroll while open and restores it after (Review Focus 4)", () => {
    const { el } = origin();
    document.body.style.overflow = "auto";
    const { unmount } = render(<ProjectRingModal project={one} originEl={el} onClose={() => {}} />);
    expect(document.body.style.overflow).toBe("hidden");
    unmount();
    expect(document.body.style.overflow).toBe("auto");
  });

  it("measures the origin card again on close (Review Focus 5)", async () => {
    const { el, measure } = origin();
    const onClose = vi.fn();
    render(<ProjectRingModal project={one} originEl={el} onClose={onClose} />);
    const opened = measure.mock.calls.length;
    expect(opened).toBeGreaterThan(0);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(measure.mock.calls.length).toBeGreaterThan(opened);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
  });

  it("morphs from the origin card's rect when the panel can be measured", async () => {
    const { el } = origin();
    const proto = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue(rect(80, 40, 768, 600));
    const onClose = vi.fn();
    render(<ProjectRingModal project={one} originEl={el} onClose={onClose} />);
    const panel = screen.getByRole("dialog");
    expect(panel.style.transformOrigin).toBe("0px 0px");
    // Laid over the card (100,200 260×320) from its rest box (80,40 768×600) before the first paint.
    expect(panel.style.transform).toBe("translate(20px, 160px) scale(0.338542, 0.533333)");
    const content = panel.firstElementChild as HTMLElement;
    expect(content.style.opacity).toBe("0");
    await waitFor(() => expect(panel.style.transform).toBe("none"));
    await waitFor(() => expect(content.style.opacity).toBe("1"));
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    proto.mockRestore();
  });
});

describe("ProjectRing with the modal", () => {
  const cardByName = (name: string) => screen.getByRole("button", { name });

  it.each(["Enter", " "])("opens on %j from the keyboard and puts focus back on the card after Escape", async (key) => {
    const { container } = render(<ProjectRing projects={two} />);
    const card = cardByName("Placeholder Project One");
    fireEvent.keyDown(document, { key: "Tab" });
    act(() => card.focus());
    // A button's activation key fires a click with detail 0.
    fireEvent.keyDown(card, { key });
    fireEvent.click(card, { detail: 0 });
    expect(screen.getByRole("dialog", { name: "Placeholder Project One" })).toBeInTheDocument();
    expect(card.style.visibility).toBe("hidden");
    expect(document.body.style.overflow).toBe("hidden");
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();

    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(card).toHaveFocus();
    expect(card.style.visibility).toBe("");
    expect(document.body.style.overflow).toBe("");
    expect(ring(container)).not.toHaveAttribute("data-open-slug");
  });

  it("hides a repeated origin card while open", async () => {
    const { container } = render(<ProjectRing projects={two} />);
    const repeat = container.querySelectorAll("button")[5];
    fireEvent.click(repeat, { detail: 1 });
    expect(screen.getByRole("dialog", { name: "Placeholder Project Two" })).toBeInTheDocument();
    expect(repeat.style.visibility).toBe("hidden");
    expect(cardByName("Placeholder Project Two").style.visibility).toBe("");
  });

  it("isn't left paused after keyboard focus, a mouse-opened modal and a mouse close", async () => {
    const { container } = render(<ProjectRing projects={two} />);
    const card = cardByName("Placeholder Project One");
    fireEvent.keyDown(document, { key: "Tab" });
    act(() => card.focus());
    expect(ring(container)).toHaveAttribute("data-paused", "true");

    fireEvent.pointerDown(card, { button: 0, pointerId: 1, clientX: 10 });
    fireEvent.pointerUp(card, { button: 0, pointerId: 1, clientX: 10 });
    fireEvent.click(card, { detail: 1 });
    const close = screen.getByRole("button", { name: "Close" });
    fireEvent.pointerDown(close, { button: 0, pointerId: 1 });
    fireEvent.click(close, { detail: 1 });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(card).toHaveFocus();
    expect(ring(container)).toHaveAttribute("data-paused", "false");
  });

  it("isn't left paused when a pointer moves focus to another card after keyboard focus", () => {
    const { container } = render(<ProjectRing projects={two} />);
    fireEvent.keyDown(document, { key: "Tab" });
    act(() => cardByName("Placeholder Project One").focus());
    expect(ring(container)).toHaveAttribute("data-paused", "true");
    fireEvent.pointerDown(document.body, { button: 0, pointerId: 2 });
    act(() => cardByName("Placeholder Project Two").focus());
    expect(ring(container)).toHaveAttribute("data-paused", "false");
  });
});
