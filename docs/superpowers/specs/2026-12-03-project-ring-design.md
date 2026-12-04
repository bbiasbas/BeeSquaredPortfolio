# Project ring: design

Agreed with the owner on 2026-12-03 in a grilling session. It combines two React Bits Pro components: Rotating Cards (`rotating-cards`, a 3D ring) and Modal Cards (`modal-cards`, a card that opens into a modal).

## Placement

- On `/projects`, above the numbered list. The list is unchanged, and it is the page without JavaScript.
- The ring is client-only. Its height is reserved so the list doesn't jump when it appears, and the reserved box is hidden without JavaScript.

## Build

- `rotating-cards` and `modal-cards` are installed unchanged into `src/components/react-bits/`.
- The combined component lives in `src/components/motion/project-ring.tsx`. It takes the ring mechanics from Rotating Cards and the modal mechanics from Modal Cards. The installed originals are not edited.

## Ring

- Auto-rotates, drag on, mouse wheel off, pause on hover.
- Card size: 400×320 with radius 460 at `md` and up, and 260×240 with radius 280 below `md` (widened at the owner's request). Tuned in the browser.
- Radius rule: `radius = max(base, (cardWidth + 20) / (2·sin(π/n)))` for n slots, so neighbours never touch past 6 slots; the root widens to `2·radius + cardWidth`, the reserved height stays.
- Minimum 6 cards: projects repeat until the ring has at least 6. The repeats are `aria-hidden` and skipped by Tab. Once there are 6 or more real projects, no repeats are made.
- Card face: a mini live `heroChart` (no axes, labels or tooltips, `aria-hidden`) in the project's colour, with the number and title. The card edge is a neutral hairline.
- Each card is a focusable button that opens with Enter or Space.
- Pauses while the modal is open and resumes from the same angle.

## Modal

- **Open:** the card morphs into the modal, and the mini chart becomes the full chart. If the morph can't be made reliable, fall back to a fade or scale from the centre, and tell the owner.
- **Contents:** "No. NN", the title, the full live `heroChart` in the project's colour, `overview` (falling back to `summary`), "Placeholder study — synthetic data" when the project is tagged `placeholder`, and one neutral button, "View the full project", linking to `/projects/<slug>`.
- **Backdrop:** a soft glow in the project's colour.
- **Close:** Escape, a backdrop click or the × button. Focus is trapped while it's open and returns to the opening card. The URL doesn't change.

## Reduced motion

- The ring doesn't rotate by itself but can still be dragged. The modal fades in, with no spring and no morph.

## Content

- New frontmatter fields: `overview?: string` and `color: { light: "#rrggbb", dark: "#rrggbb" }`, validated by Zod.
- Each colour needs at least 3:1 contrast against its theme's background (`#f4f5f6` light, `#121316` dark), enforced by a test.
- The colour appears in the backdrop glow and the chart series (card and modal) only. Card edges and the button stay neutral.
- PRODUCT.md and DESIGN.md each get a line recording this exception to the Plate Rule and the "never cards" checklist rule.

## Tests

- **Vitest:** repeats are hidden and skipped by Tab, the minimum count works, Enter and Space open the modal, Escape closes it and focus returns to the card, the placeholder note shows, and the colour contrast passes.
- **Playwright:** on `/projects`, clicking a card opens the modal with the chart and the modal closes again. With reduced motion on, nothing rotates by itself.
- Visual checks in light and dark mode.
