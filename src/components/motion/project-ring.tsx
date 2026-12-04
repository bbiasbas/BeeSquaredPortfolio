"use client";

import { motion, useMotionValue, useSpring, type MotionStyle } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import type { FocusEvent, MouseEvent, PointerEvent } from "react";
import { MiniChart } from "@/components/charts/mini-chart";
import type { RingProject } from "@/lib/content/ring";
import { fillRing } from "./fill-ring";

// Ring mechanics ported from src/components/react-bits/rotating-cards.tsx (never edited):
// a rAF loop advances a motion value, smoothed by the same spring, that rotates one wrapper.
const SPRING = { damping: 30, stiffness: 200, mass: 0.5 };
const SECONDS_PER_TURN = 40;
const START_ANGLE = -90; // first card at the top, upright
const DRAG_THRESHOLD = 5; // px: a press that moves less than this is a click (Review Focus 1)
const SIZES = {
  wide: { width: 260, height: 320, radius: 460 },
  narrow: { width: 190, height: 240, radius: 280 },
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

type Press = {
  id: number;
  x: number;
  y: number;
  card: HTMLElement | null;
  dragging: boolean;
  lastAngle: number;
};

/** The custom properties .project-tint reads (globals.css). MotionStyle has no slot for `--*` keys. */
const tintVars = (color: RingProject["color"]) =>
  ({ "--tint-light": color.light, "--tint-dark": color.dark }) as MotionStyle;

/** Signed difference a - b in degrees, wrapped to (-180, 180], so a drag across atan2's seam doesn't spin. */
const angleDelta = (a: number, b: number) => ((((a - b + 180) % 360) + 360) % 360) - 180;

export function ProjectRing({ projects, minCards = 6 }: { projects: RingProject[]; minCards?: number }) {
  const wide = useMediaQuery("(min-width: 768px)");
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const autoPlay = !reducedMotion;
  const { width, height, radius } = wide ? SIZES.wide : SIZES.narrow;

  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  // The open card. Its element is the morph origin for the modal (Task 5).
  const [open, setOpen] = useState<{ slug: string; el: HTMLElement } | null>(null);
  const openSlug = open?.slug ?? null;
  const paused = hovered || focused || dragging || openSlug !== null;

  const rootRef = useRef<HTMLDivElement>(null);
  const pressRef = useRef<Press | null>(null);
  const rotationRef = useRef(0);
  const rotation = useMotionValue(0);
  const smoothRotation = useSpring(rotation, SPRING);

  // Stop at the angle the eye sees (the spring lags the target), so resuming carries on from there.
  const holdAtVisibleAngle = useCallback(() => {
    rotationRef.current = smoothRotation.get();
    rotation.set(rotationRef.current);
  }, [rotation, smoothRotation]);

  useEffect(() => {
    if (paused || !autoPlay) {
      holdAtVisibleAngle();
      return;
    }
    let frame = 0;
    let last: number | null = null;
    const tick = (time: number) => {
      if (last !== null) {
        rotationRef.current += (360 / SECONDS_PER_TURN) * ((time - last) / 1000);
        rotation.set(rotationRef.current);
      }
      last = time;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [paused, autoPlay, rotation, holdAtVisibleAngle]);

  const slots = useMemo(() => {
    const filled = fillRing(projects, minCards);
    return filled.map((slot, i) => {
      const angle = START_ANGLE + (360 / filled.length) * i;
      const rad = (angle * Math.PI) / 180;
      return { ...slot, angle, x: Math.cos(rad) * radius, y: Math.sin(rad) * radius };
    });
  }, [projects, minCards, radius]);

  const angleAt = (clientX: number, clientY: number) => {
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return 0;
    const dy = clientY - (rect.top + rect.height / 2);
    const dx = clientX - (rect.left + rect.width / 2);
    return (Math.atan2(dy, dx) * 180) / Math.PI;
  };

  const openCard = (el: HTMLElement) => {
    const slug = el.dataset.slug;
    if (slug) setOpen({ slug, el });
  };

  // Pointer handling lives on the root, so a drag can start anywhere and a card opens only on a
  // press that stays put. The click that follows a pointer press is ignored (see onCardClick).
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const card = (e.target as Element).closest<HTMLElement>("[data-slug]");
    pressRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, card, dragging: false, lastAngle: 0 };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const press = pressRef.current;
    if (!press || press.id !== e.pointerId) return;
    if (!press.dragging) {
      if (Math.hypot(e.clientX - press.x, e.clientY - press.y) < DRAG_THRESHOLD) return;
      press.dragging = true;
      press.lastAngle = angleAt(press.x, press.y);
      holdAtVisibleAngle();
      setDragging(true);
      rootRef.current?.setPointerCapture?.(e.pointerId);
    }
    const angle = angleAt(e.clientX, e.clientY);
    rotationRef.current += angleDelta(angle, press.lastAngle);
    press.lastAngle = angle;
    rotation.set(rotationRef.current);
  };

  const endPress = (e: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const press = pressRef.current;
    if (!press || press.id !== e.pointerId) return;
    pressRef.current = null;
    if (press.dragging) setDragging(false);
    else if (!cancelled && press.card) openCard(press.card);
  };

  // Enter and Space activate a button as a click with detail 0; pointer clicks (detail >= 1) were
  // already handled on pointerup, or were a drag.
  const onCardClick = (e: MouseEvent<HTMLButtonElement>) => {
    if (e.detail === 0) openCard(e.currentTarget);
  };

  // Focus inside the ring pauses it (Review Focus 2). Mouse presses don't focus cards (see
  // onMouseDown on the root), so a drag that starts on a card doesn't leave the ring held.
  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false);
  };

  if (projects.length === 0) return null;
  // TASK 5: const openProject = projects.find((p) => p.slug === openSlug);

  return (
    <>
      <div
        ref={rootRef}
        className="relative mx-auto touch-pan-y select-none"
        style={{ width: radius * 2 + width, height: radius * 2 + height }}
        data-paused={paused}
        data-autoplay={autoPlay}
        data-open-slug={openSlug ?? undefined}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => endPress(e, false)}
        onPointerCancel={(e) => endPress(e, true)}
        onMouseDown={(e) => e.preventDefault()}
        onFocus={() => setFocused(true)}
        onBlur={onBlur}
      >
        <motion.div className="relative h-full w-full" style={{ rotate: smoothRotation, willChange: "transform" }}>
          {slots.map(({ item: p, repeat, key, angle, x, y }, i) => (
            <motion.button
              key={key}
              type="button"
              data-slug={p.slug}
              aria-label={p.title}
              aria-hidden={repeat || undefined}
              tabIndex={repeat ? -1 : undefined}
              className="project-tint absolute top-1/2 left-1/2 flex cursor-pointer flex-col gap-3 border border-border bg-bg p-4 text-left text-fg"
              style={{
                ...tintVars(p.color),
                width,
                height,
                marginLeft: -width / 2,
                marginTop: -height / 2,
                x,
                y,
                rotate: angle + 90,
                willChange: "transform",
              }}
              initial={reducedMotion ? false : { opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: i * 0.05, ease: "easeOut" }}
              whileHover={reducedMotion ? undefined : { scale: 1.05, transition: { duration: 0.2 } }}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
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
            </motion.button>
          ))}
        </motion.div>
      </div>
      {/* TASK 5: the modal goes here, OUTSIDE the root div: React events bubble through portals, and
          the root's pointer/mousedown/focus handlers must not see the modal's. For example:
          {openProject && open && (
            <ProjectRingModal project={openProject} originEl={open.el} onClose={() => setOpen(null)} />
          )} */}
    </>
  );
}
