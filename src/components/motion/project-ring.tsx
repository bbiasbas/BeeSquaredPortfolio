"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import { flushSync } from "react-dom";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, FocusEvent, MouseEvent, PointerEvent, RefObject } from "react";
import { MiniChart } from "@/components/charts/mini-chart";
import type { RingProject } from "@/lib/content/ring";
import { fillRing, ringRadius } from "./fill-ring";
import { ProjectRingModal } from "./project-ring-modal";

// Rotation engine ported from src/components/react-bits/rotating-cards.tsx (never edited): a rAF
// loop advances a motion value, smoothed by the same spring. Unlike the vendor's flat wheel, the
// value feeds rotateY: a carousel around a vertical axis, cards upright and facing outward.
const SPRING = { damping: 30, stiffness: 200, mass: 0.5 };
const SECONDS_PER_TURN = 40;
const PERSPECTIVE = 1400; // px
const DRAG_THRESHOLD = 5; // px: a press that moves less than this is a click (Review Focus 1)
const BREATHING = 80; // px of vertical room around the front card
const MAX_FRAME = 0.1; // s: the most one frame may advance the ring (rAF stops in hidden tabs)
// Base radii, owner-tuned for 6 slots; ringRadius grows them when more cards would touch.
const SIZES = {
  wide: { width: 400, height: 320, radius: 460 },
  narrow: { width: 260, height: 240, radius: 280 },
};

function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
}

/** Last input kind on the page, as browsers use it for :focus-visible (which jsdom lacks). */
function useLastInput() {
  const last = useRef<"keyboard" | "pointer">("keyboard");
  useEffect(() => {
    const key = () => (last.current = "keyboard");
    const pointer = () => (last.current = "pointer");
    document.addEventListener("keydown", key, true);
    document.addEventListener("pointerdown", pointer, true);
    return () => {
      document.removeEventListener("keydown", key, true);
      document.removeEventListener("pointerdown", pointer, true);
    };
  }, []);
  return last;
}

type Press = { id: number; x: number; lastX: number; dragging: boolean };

/** Whether `ref`'s element is on screen. Assumed so where IntersectionObserver is missing (jsdom). */
function useInView(ref: RefObject<HTMLElement | null>, enabled: boolean) {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!enabled || !el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, enabled]);
  return inView;
}

type Open = {
  slug: string;
  el: HTMLElement; // the clicked card (maybe a repeat): the morph's origin, hidden while open
  index: number;
  focusEl: HTMLElement; // the real card for the slug: gets focus back on close
  viaKeyboard: boolean;
};

/** Signed difference a - b in degrees, wrapped to [-180, 180). */
const angleDelta = (a: number, b: number) => ((((a - b + 180) % 360) + 360) % 360) - 180;

export function ProjectRing({ projects, minCards = 6 }: { projects: RingProject[]; minCards?: number }) {
  const wide = useMediaQuery("(min-width: 768px)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const autoPlay = !reducedMotion;
  const { width, height, radius: baseRadius } = wide ? SIZES.wide : SIZES.narrow;
  const slots = useMemo(() => {
    const filled = fillRing(projects, minCards);
    return filled.map((slot, i) => ({ ...slot, angle: (360 / filled.length) * i }));
  }, [projects, minCards]);
  const radius = ringRadius(baseRadius, width, slots.length);
  const boxWidth = radius * 2 + width;
  const degreesPerPx = 180 / boxWidth; // a drag across the ring is about half a turn

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false); // keyboard focus only
  const [dragging, setDragging] = useState(false);
  const [open, setOpen] = useState<Open | null>(null);
  const openSlug = open?.slug ?? null;
  const paused = hovered || focused || dragging || openSlug !== null;
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, projects.length > 0);
  const running = autoPlay && !paused && inView;

  const pressRef = useRef<Press | null>(null);
  const suppressClickRef = useRef(false);
  const runningRef = useRef(running);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  // Focus put back by the modal: "hold" (opened by keyboard) turns and holds as keyboard focus
  // does; "resume" (opened by pointer) neither turns nor pauses.
  const restoringFocusRef = useRef<"hold" | "resume" | null>(null);
  const lastInput = useLastInput();
  const rotationRef = useRef(0);
  const rotation = useMotionValue(0);
  const smoothRotation = useSpring(rotation, SPRING);

  // Entering a pause from autoplay: stop at the angle the eye sees (the spring lags its target),
  // so resuming carries on from there. Called from the event that pauses, before it moves the
  // target itself, so it never throws away a drag or a turn-to-front.
  const holdIfRunning = () => {
    if (!runningRef.current) return;
    rotationRef.current = smoothRotation.get();
    rotation.set(rotationRef.current);
  };

  const turnTo = (target: number) => {
    rotationRef.current = target;
    rotation.set(target);
    if (reducedMotion) smoothRotation.jump(target);
  };

  useEffect(() => {
    runningRef.current = running;
    if (!running) return;
    let frame = 0;
    let last: number | null = null;
    const tick = (time: number) => {
      if (last !== null) {
        const dt = Math.min((time - last) / 1000, MAX_FRAME); // no whip after a hidden tab
        rotationRef.current += (360 / SECONDS_PER_TURN) * dt;
        rotation.set(rotationRef.current);
      }
      last = time;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, rotation]);

  // Cards toward the back dim; once facing away they take no pointer events (their backs are hidden).
  useEffect(() => {
    const update = (rot: number) => {
      slots.forEach(({ angle }, i) => {
        const el = cardRefs.current[i];
        if (!el) return;
        const facing = Math.cos(((angle + rot) * Math.PI) / 180);
        el.style.opacity = String(0.4 + 0.6 * Math.max(0, facing));
        el.style.pointerEvents = facing > 0.01 ? "" : "none";
      });
    };
    update(smoothRotation.get());
    return smoothRotation.on("change", update);
  }, [slots, smoothRotation]);

  // Pointer handling lives on the root so a drag can start anywhere. Opening is the cards' click.
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    suppressClickRef.current = false;
    if (e.button !== 0) return;
    pressRef.current = { id: e.pointerId, x: e.clientX, lastX: e.clientX, dragging: false };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const press = pressRef.current;
    if (!press || press.id !== e.pointerId) return;
    if (!press.dragging) {
      if (Math.abs(e.clientX - press.x) < DRAG_THRESHOLD) return;
      press.dragging = true;
      holdIfRunning();
      setDragging(true);
      e.currentTarget.setPointerCapture?.(e.pointerId);
    }
    turnTo(rotationRef.current + (e.clientX - press.lastX) * degreesPerPx);
    press.lastX = e.clientX;
  };

  const endPress = (e: PointerEvent<HTMLDivElement>) => {
    const press = pressRef.current;
    if (!press || press.id !== e.pointerId) return;
    pressRef.current = null;
    if (press.dragging) {
      suppressClickRef.current = true; // the click that may follow ends a drag, not a press
      setDragging(false);
    }
  };

  // Every click opens (mouse, keyboard, assistive tech), except the one that ends a drag. Keyboard
  // clicks (detail 0) are never suppressed, in case a drag's click went to the root instead.
  const onCardClick = (e: MouseEvent<HTMLButtonElement>) => {
    const suppressed = suppressClickRef.current && e.detail > 0;
    suppressClickRef.current = false;
    const slug = e.currentTarget.dataset.slug;
    if (suppressed || !slug) return;
    holdIfRunning();
    const el = e.currentTarget;
    // Repeats are aria-hidden and out of the Tab order, so focus goes back to the real card.
    const real = cardRefs.current[projects.findIndex((p) => p.slug === slug)];
    setOpen({
      slug,
      el,
      index: Number(el.dataset.index),
      focusEl: real ?? el,
      viaKeyboard: e.detail === 0 && lastInput.current === "keyboard",
    });
  };

  // Keyboard focus turns its card to the front (shortest way) and holds it there (Review Focus 2).
  // Focus put back by the modal does the same when the modal was opened by keyboard, however it
  // closed, so focus stays visible (WCAG 2.4.7). Focus from a pointer, or put back after a
  // pointer-opened modal, doesn't turn or pause the ring, and ends a hold left by earlier focus.
  const onFocus = (e: FocusEvent<HTMLDivElement>) => {
    const restoring = restoringFocusRef.current;
    if (restoring === "resume" || (restoring === null && lastInput.current !== "keyboard")) return setFocused(false);
    const index = Number((e.target as HTMLElement).dataset.index);
    if (Number.isNaN(index)) return;
    holdIfRunning();
    const front = -slots[index].angle;
    turnTo(rotationRef.current + angleDelta(front, rotationRef.current));
    setFocused(true);
  };
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
  };

  // Close: show the card again (and lift the modal's inert), then give focus back to the real
  // card (a hidden or inert element can't take focus).
  const closeModal = () => {
    if (!open) return;
    const { focusEl, viaKeyboard } = open;
    flushSync(() => setOpen(null));
    restoringFocusRef.current = viaKeyboard ? "hold" : "resume";
    try {
      focusEl.focus({ preventScroll: true });
    } finally {
      restoringFocusRef.current = null;
    }
  };

  if (projects.length === 0) return null;
  const openProject = projects.find((p) => p.slug === openSlug);

  return (
    <>
      <div
        ref={rootRef}
        className="relative mx-auto touch-pan-y select-none"
        style={{ width: boxWidth, height: height + BREATHING, perspective: PERSPECTIVE }}
        data-paused={paused}
        data-autoplay={autoPlay}
        data-in-view={inView}
        data-open-slug={openSlug ?? undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPress}
        onPointerCancel={endPress}
        onFocus={onFocus}
        onBlur={onBlur}
      >
        {/* Pushed back by the radius, so the front card sits at z = 0 and reads at full size. */}
        <motion.div
          className="relative h-full w-full"
          style={{ z: -radius, rotateY: smoothRotation, transformStyle: "preserve-3d", willChange: "transform" }}
        >
          {slots.map(({ item: p, repeat, key, angle }, i) => (
            <button
              key={key}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              type="button"
              data-slug={p.slug}
              data-index={i}
              aria-label={p.title}
              aria-hidden={repeat || undefined}
              tabIndex={repeat ? -1 : undefined}
              className="project-tint absolute top-1/2 left-1/2 flex cursor-pointer flex-col gap-3 border border-border bg-bg p-4 text-left text-fg"
              style={
                {
                  "--tint-light": p.color.light,
                  "--tint-dark": p.color.dark,
                  width,
                  height,
                  marginLeft: -width / 2,
                  marginTop: -height / 2,
                  transform: `rotateY(${angle}deg) translateZ(${radius}px)`,
                  backfaceVisibility: "hidden",
                  visibility: open?.index === i ? "hidden" : undefined,
                } as CSSProperties
              }
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                holdIfRunning();
                setHovered(true);
              }}
              onPointerLeave={(e) => e.pointerType === "mouse" && setHovered(false)}
              onClick={onCardClick}
            >
              <span className="block min-h-0 w-full flex-1">
                <MiniChart chart={p.chart} />
              </span>
              <span className="block text-sm font-medium tracking-[0.02em] text-muted tabular-nums [font-stretch:125%]">
                No. {p.number}
              </span>
              <span className="block leading-tight font-medium tracking-tight">{p.title}</span>
            </button>
          ))}
        </motion.div>
      </div>
      {/* Outside the root: React events bubble through portals, and the root's pointer and focus
          handlers must not see the modal's. */}
      {openProject && open && <ProjectRingModal project={openProject} originEl={open.el} onClose={closeModal} />}
    </>
  );
}
