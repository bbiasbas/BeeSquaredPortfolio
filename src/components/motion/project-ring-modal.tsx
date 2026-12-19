"use client";

import { animate } from "motion/react";
import Link from "next/link";
import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { createPortal } from "react-dom";
import { ChartView } from "@/components/charts/chart-view";
import type { RingProject } from "@/lib/content/ring";

// Mechanics ported from src/components/react-bits/modal-cards.tsx (never edited): portal, dimmed
// backdrop with a radial glow at its default position, Escape on document, scroll lock. The entry
// is a FLIP morph from the clicked card instead of the vendor's shared-layout scale.
const SPRING = { type: "spring", stiffness: 300, damping: 30 } as const; // Modal Cards "normal"
const MOVE = 0.4; // s, "normal" duration: the contents fade in after 60% of it
const FADE = 0.15; // s, reduced motion: opacity only
const GLOW = "radial-gradient(at 50% 10%, color-mix(in srgb, var(--tint) 35%, transparent), transparent 60%)";
const FOCUSABLE = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])';

type Box = { left: number; top: number; width: number; height: number };

/** The transform that lays the panel (at rest at `to`) over `from`, with a top-left origin. */
function flip(from: Box, to: Box) {
  return { x: from.left - to.left, y: from.top - to.top, scaleX: from.width / to.width, scaleY: from.height / to.height };
}

const usable = (b: Box) => b.width >= 1 && b.height >= 1;

export function ProjectRingModal({
  project,
  originEl,
  onClose,
}: {
  project: RingProject;
  originEl: HTMLElement;
  onClose: () => void;
}) {
  const titleId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closingRef = useRef(false);
  const restRef = useRef<Box | null>(null); // the panel's box at rest, for a close mid-morph
  const settledRef = useRef(true);

  const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

  // Open: lay the panel over the card before the first paint, then spring it to rest.
  useLayoutEffect(() => {
    const panel = panelRef.current!;
    const content = contentRef.current!;
    const backdrop = backdropRef.current!;
    closeRef.current?.focus({ preventScroll: true });
    // Lock scroll before measuring: removing a classic scrollbar moves the panel.
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const unlock = () => (document.body.style.overflow = overflow);

    const origin = originEl.getBoundingClientRect();
    const final = panel.getBoundingClientRect();
    if (reducedMotion() || !usable(origin) || !usable(final)) {
      panel.style.opacity = "0";
      backdrop.style.opacity = "0";
      const a = animate(panel, { opacity: 1 }, { duration: FADE });
      const b = animate(backdrop, { opacity: 1 }, { duration: FADE });
      return () => {
        a.stop();
        b.stop();
        unlock();
      };
    }
    restRef.current = final;
    settledRef.current = false;
    const from = flip(origin, final);
    panel.style.transform = `translate(${from.x}px, ${from.y}px) scale(${from.scaleX}, ${from.scaleY})`;
    content.style.opacity = "0";
    backdrop.style.opacity = "0";
    const move = animate(panel, { x: [from.x, 0], y: [from.y, 0], scaleX: [from.scaleX, 1], scaleY: [from.scaleY, 1] }, SPRING);
    move.then(() => (settledRef.current = true));
    const fade = animate(content, { opacity: 1 }, { delay: MOVE * 0.6, duration: MOVE * 0.4 });
    const dim = animate(backdrop, { opacity: 1 }, { duration: MOVE, ease: [0.32, 0.72, 0, 1] });
    return () => {
      move.stop();
      fade.stop();
      dim.stop();
      // Back to rest, so a re-run (StrictMode) measures the panel untransformed.
      panel.style.transform = "";
      content.style.opacity = "";
      backdrop.style.opacity = "";
      unlock();
    };
    // Runs once per opening: the origin is fixed for the modal's life.
  }, [originEl]);

  // Everything else on the page is inert while open: the header, #main, the footer, the skip
  // link. Elements that were inert already are left as they were.
  useLayoutEffect(() => {
    const root = rootRef.current;
    const others = Array.from(document.body.children).filter((el) => el !== root && !el.hasAttribute("inert"));
    for (const el of others) el.setAttribute("inert", "");
    return () => {
      for (const el of others) el.removeAttribute("inert");
    };
  }, []);

  // Close: measure the card again (the page or ring may have moved), run the move in reverse.
  const close = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    const panel = panelRef.current;
    const content = contentRef.current;
    const backdrop = backdropRef.current;
    const origin = originEl.getBoundingClientRect();
    if (!panel || !content || !backdrop) return onClose();
    // At rest the panel's transform is identity, so its box is the base. Mid-morph, use the one from opening.
    const final = settledRef.current || !restRef.current ? panel.getBoundingClientRect() : restRef.current;
    const done = () => onClose();
    if (reducedMotion() || !usable(origin) || !usable(final)) {
      animate(backdrop, { opacity: 0 }, { duration: FADE });
      animate(panel, { opacity: 0 }, { duration: FADE }).then(done);
      return;
    }
    const to = flip(origin, final);
    animate(content, { opacity: 0 }, { duration: MOVE * 0.25 });
    animate(backdrop, { opacity: 0 }, { duration: MOVE, ease: [0.32, 0.72, 0, 1] });
    animate(panel, { x: to.x, y: to.y, scaleX: to.scaleX, scaleY: to.scaleY }, SPRING).then(done);
  };
  // Keep Tab inside the panel. On document, not the panel: a click on plain text can leave focus
  // on the panel (tabIndex -1) or on <body>, and the next Tab must still come back in.
  const trapTab = (e: globalThis.KeyboardEvent) => {
    const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
    if (items.length === 0) return;
    const at = items.indexOf(document.activeElement as HTMLElement);
    const next = e.shiftKey ? (at <= 0 ? items.length - 1 : null) : at === -1 || at === items.length - 1 ? 0 : null;
    if (next === null) return;
    e.preventDefault();
    items[next].focus();
  };
  const onKey = useEffectEvent((e: globalThis.KeyboardEvent) => {
    if (e.key === "Escape") close();
    else if (e.key === "Tab") trapTab(e);
  });

  useEffect(() => {
    const listener = (e: globalThis.KeyboardEvent) => onKey(e);
    document.addEventListener("keydown", listener);
    return () => document.removeEventListener("keydown", listener);
  }, []);

  return createPortal(
    <div
      ref={rootRef}
      className="project-tint fixed inset-0 z-50"
      style={{ "--tint-light": project.color.light, "--tint-dark": project.color.dark } as CSSProperties}
    >
      <div
        ref={backdropRef}
        data-ring-backdrop=""
        aria-hidden="true"
        className="absolute inset-0 cursor-pointer bg-bg/80"
        style={{ backgroundImage: GLOW }}
        onClick={close}
      />
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 md:p-8">
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          tabIndex={-1}
          className="pointer-events-auto relative max-h-[85vh] w-full max-w-3xl overflow-y-auto border border-border bg-bg text-fg outline-none"
          style={{ transformOrigin: "0 0" }}
        >
          <div ref={contentRef} className="flex flex-col gap-6 p-6 md:p-8">
            <div className="flex items-start justify-between gap-6">
              <div className="flex flex-col gap-2">
                <p className="text-sm font-medium tracking-[0.02em] text-muted tabular-nums [font-stretch:125%]">
                  No. {project.number}
                </p>
                <h2 id={titleId} className="text-2xl leading-tight font-medium tracking-tight md:text-3xl">
                  {project.title}
                </h2>
                {project.placeholder && <p className="text-sm text-muted">Placeholder study — synthetic data</p>}
              </div>
              <button
                ref={closeRef}
                type="button"
                aria-label="Close"
                className="-mt-1 -mr-2 cursor-pointer px-2 text-2xl leading-none text-muted hover:text-fg"
                onClick={close}
              >
                <span aria-hidden="true">×</span>
              </button>
            </div>
            <p className="max-w-prose text-fg">{project.overview}</p>
            <ChartView chart={project.chart} />
            <p>
              <Link
                href={`/projects/${project.slug}`}
                className="underline decoration-border underline-offset-4 hover:text-accent hover:decoration-accent"
              >
                View the full project
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
