---
name: bee-squared
description: An exhibition catalogue for data analysis. Each project is a plate with its wall label.
colors:
  bg: "#f4f5f6"
  fg: "#15171a"
  muted: "#5b6068"
  accent: "#2b3fd6"
  border: "#d5d8dc"
  chart-1: "#2a78d6"
  chart-2: "#d4561f"
  chart-3: "#14936a"
  chart-4: "#b27a00"
  chart-5: "#d0538a"
  chart-6: "#008300"
  chart-axis: "#5b6068"
  chart-grid: "#e2e4e7"
  bg-dark: "#121316"
  fg-dark: "#eceef0"
  muted-dark: "#9aa0a8"
  accent-dark: "#8f9cff"
  border-dark: "#2f3238"
  chart-1-dark: "#3987e5"
  chart-2-dark: "#d95926"
  chart-3-dark: "#199e70"
  chart-4-dark: "#c98500"
  chart-5-dark: "#d55181"
  chart-6-dark: "#0ca30c"
  chart-axis-dark: "#9aa0a8"
  chart-grid-dark: "#25272c"
typography:
  display:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "clamp(3rem, 2rem + 6vw, 7.5rem)"
    fontWeight: 500
    lineHeight: 0.95
    letterSpacing: "-0.035em"
  catalogue-number:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: "0.02em"
  heading:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  accent-word:
    fontFamily: "Source Serif 4, ui-serif, Georgia, serif"
    fontWeight: 400
  body:
    fontFamily: "Source Serif 4, ui-serif, Georgia, serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Archivo, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.4
  chart-text:
    fontFamily: "Fragment Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.3
rounded:
  none: "0px"
spacing:
  gutter: "24px"
  section: "clamp(6rem, 4rem + 6vw, 10rem)"
components:
  link:
    textColor: "{colors.fg}"
  link-active:
    textColor: "{colors.accent}"
  theme-toggle:
    textColor: "{colors.muted}"
    typography: "{typography.label}"
---

# Design System: bee-squared

## Overview

**North star: the exhibition catalogue.** Every project on the site is a catalogued work. Its hero chart is the *plate*, hung large on a quiet ground, and beside it sits the *wall label*: catalogue number, title, the question in one line, medium (tools), data (sources) and year. The site reads like a well-made museum catalogue: big confident display type, small precise labels, long comfortable essays, and almost no chrome.

The direction was pinned by the spec as editorial, with technical/data accents only inside data visuals, light and dark from day one, and no theme from the name. The catalogue world satisfies all four: catalogues are editorial publications, the plate is the only place data styling appears, a gallery works lit and unlit, and nothing about it is a bee.

Mode: Experience. The work leads from the first viewport. References set the craft bar, not the look: apple.com for one object presented alone on a generous ground; gucci.com for the scale contrast between enormous display type and tiny labels, and for chrome that stays monochrome; breakpoint-club.com for the traits listed under Components.

Key characteristics:
- Achromatic chrome. In any viewport, the chart is the only thing in colour, plus the accent on the one selected thing.
- Numbered everything: projects carry catalogue numbers ("No. 02") and case-study sections carry section numbers ("01").
- Square corners, 1px hairlines, no shadows, no gradients.

## Colors

Strategy: Restrained. Tinted neutrals plus one spot colour; all other chroma belongs to the data.

### Primary

- **Ultramarine spot** (accent; dark: accent-dark). The catalogue's one spot colour. It marks only the selected or active thing: the current nav item, the hovered/focused checklist row, link underlines on hover, the focus ring. Contrast on the ground is 6.9:1 light and 7.4:1 dark, so it is safe as text.

### Neutral

- **Gallery white** (bg) and **unlit gallery** (bg-dark): cool, very slightly blue-grey grounds. Deliberately not cream or paper.
- **Ink** (fg / fg-dark): near-black and near-white, 16:1 on their grounds.
- **Label grey** (muted / muted-dark): wall-label metadata, dates, captions. 5.8:1 light, 7.1:1 dark, so it passes AA as body text.
- **Hairline** (border / border-dark): rules between checklist rows, section dividers, table lines. Decorative only, never the sole affordance of a control.

### Chart colours

`--chart-1` … `--chart-6` are a categorical set in a fixed order (blue, orange, aqua, ochre, magenta, green). They come from the dataviz skill's validated reference palette. The light steps were darkened so every slot clears 3:1 against `#f4f5f6`. Validator results:
- light: lightness band, chroma, CVD separation (worst adjacent ΔE 8.4), normal-vision floor (17.7) and contrast all PASS;
- dark: every check PASS (worst adjacent CVD ΔE 8.4, normal-vision 19.3).

`--chart-axis` is the label grey and `--chart-grid` is a step fainter than the hairline, so grids recede.

### Named Rules

**The Plate Rule.** Colour belongs to the data. Chrome is never chromatic except the accent on the one selected thing.

**The Fixed Order Rule.** Series take `--chart-1`, `--chart-2` … in order, never cycled. A project keeps its slot across every chart on the site. One series uses `--chart-1` only. Scatter and other all-pairs charts use at most the first three slots. Past six series, fold into "Other".

**The Ink Text Rule.** Chart text (values, ticks, legends) wears `fg` or `muted` ink, never a series colour.

**The Ring Exception.** Inside the project ring, a project's own colour tints its chart series and the modal's backdrop glow. An agreed exception to the Plate Rule and to "never cards" / "no gradients", agreed with the owner 2026-12-03. Buttons and edges stay neutral.

## Typography

Three families, all loaded through `next/font/google` in `src/app/layout.tsx`:

- **Archivo** (`--font-archivo`, Tailwind `font-sans`, the default body face). A grotesque with a width axis (`wdth` 62–125, loaded). It covers display, headings, catalogue numbers, nav and labels. Display and catalogue numbers are set expanded (`font-stretch: 112%`–`125%`) at weight 500, like a catalogue's title page. UI text stays at normal width.
- **Source Serif 4** (`--font-source-serif`, `font-serif`), with the optical-size axis and a real italic. It is the reading face for case-study bodies, the blog intro and About. Its italic supplies the accent word in headings.
- **Fragment Mono** (`--font-fragment-mono`, `font-mono`). Used only inside data visuals (ticks, tooltips, values) and in code blocks in case-study Method sections. Not preloaded.

### Hierarchy

- Display (`text-display`, `clamp(3rem, 2rem + 6vw, 7.5rem)`, line-height 0.95, tracking -0.035em): one per page, at the top. On Home from md up it is capped at `min(6.5vw, 7.5rem)`, because the statement shares the first viewport with the plate in a five-column slot and the uncapped size breaks words there.
- Case-study title: the h1 sits in the wall label at heading scale (`text-3xl`/`md:text-4xl`), so the plate, not the title, dominates the header.
- Heading: Archivo 500, around 2.25rem, tight leading.
- Catalogue number: Archivo 500 expanded, small, tabular figures (`tabular-nums`). Works are numbered as catalogue entries, `No. 01`, `No. 02`, on checklist rows, wall labels and case-study headers. Case-study sections use bare section numbers, `01` to `05`. The two never share a form.
- Body: Source Serif 4, 1.125rem / 1.6, measure 60–70ch.
- Label: Archivo 400, 0.875rem, label grey.
- Chart text: Fragment Mono 0.75rem.

### Named Rules

**The One Italic Rule.** A heading may set at most one word in Source Serif italic, and only the word that carries the meaning. Never whole sentences, never body emphasis by default.

**The Two Scales Rule.** Pair very large with very small. Avoid mid-size type doing everything.

## Layout

- 12-column grid, 24px gutters, max content width about 1440px. Reading columns cap at 70ch.
- Sections are separated by generous space (`clamp(6rem, 4rem + 6vw, 10rem)`), with more space above a heading than below it.
- Case studies hang off one left column of numbered section labels (01 Question, 02 Data, 03 Method, 04 Findings, 05 What I'd do next), with the reading column beside it. On phones the labels sit above each section.
- Below 768px the plate goes full width and the wall label follows under it.

## Elevation & Depth

Flat. No shadows and no blur. Depth comes only from scale and from the plate sitting alone on the ground.

## Shapes

Square corners everywhere (0px). Rules are 1px hairlines in `border`. Chart marks follow the dataviz skill: 2px lines, small rounding on bar data ends only.

## Components

### Navigation

Minimal nav, borrowed from Break Point: the wordmark "bee-squared" in Archivo on the left; Projects, Blog, Interests and About as plain text links on the right, followed by the theme toggle. No icons and no boxed buttons. The current page's link is in the accent. Below 768px, a single text "Menu" button opens the same list.

### Theme toggle

`src/components/theme-toggle.tsx`. A text button in label grey that names the theme it switches to ("Dark" / "Light"). Its accessible name is "Switch to dark theme" or "Switch to light theme". It sets `data-theme` on `<html>` and stores the choice in `localStorage.theme`. With nothing stored, CSS follows the OS setting. An inline script in `layout.tsx` applies a stored choice before first paint. It sits in the header after the nav.

### Plate and wall label (signature)

This is the hero centerpiece of Home and the header of each case study.
- **Plate:** the project's `heroChart`, rendered large (about 60% of the width on desktop) on the bare ground, with no card, border or background.
- **Wall label:** the catalogue number, the title (Archivo 500), the question in one line (Source Serif), then "Medium" (tools), "Data" (dataSources) and the year as label-grey rows, and the primary action "Read the case study". Placeholder projects carry a visible "Placeholder study — synthetic data" line.
- **Case-study header:** the plate in 8 columns, the wall label beside it in 4 (the h1 is the label's title; the actions "Read the code", "See it live", "Download the dataset" replace "Read the case study", and on placeholder projects each ends "(placeholder)"). Below 768px the plate comes first, full width, and the label follows. The body does not print the hero chart again.
- **Without JS:** the plate keeps its box and shows its rows as a ruled table.
- **Home first viewport:** the display statement (with one italic accent word) top-left at about a third of the width, the plate dominant on the right, the wall label under the plate, and the first row of the checklist visible above the fold.
- **Motion:** the plate draws itself in once on load (react-bits; about 900ms, ease-out). This is the site's one hero entrance. With reduced motion, the finished plate is shown.

### Checklist of works

The projects index, on Home and on /projects. It is a single ruled list, never cards: number, title, medium and year per row, divided by hairlines. On Home, hovering or focusing a row swaps the plate and label (200ms crossfade) and marks the row in the accent; at rest the lead row wears the accent, since its plate is the one showing. The list has no visible heading on Home (an sr-only "Works"), so its first row clears the 1440×900 fold; "See all projects" follows the list. On touch, rows are plain links.

### Project ring

A 3D carousel of project cards on /projects, above the checklist. Each card is a mini hero chart in the project's colour, "No. NN" and the title, with a hairline edge, no shadow and no rounding. Clicking a card morphs it into a modal preview: the full chart, the overview, the placeholder note and "View the full project". The backdrop glows in the project's colour. The ring pauses on hover, on keyboard focus, while dragged and while the modal is open. With reduced motion there is no autoplay and the modal only fades. Without JS the ring is hidden and the checklist is the page.

### Break Point traits borrowed

1. **Numbered sections:** as catalogue numbers (Archivo expanded, tabular): "No. 02" for works, bare "01"–"05" for case-study sections. Home's Writing and Outside-work sections are unnumbered, so a section number is never mistaken for a work.
2. **Italic accent words:** the One Italic Rule, in Source Serif 4 italic.
3. **Minimal nav:** text links only, as above.

Not borrowed: anything else. Decoration stays out. These traits come from the spec's own list; the reference site was not inspected in the session that wrote this file.

## Do's and Don'ts

### Do:
- Use the token utilities: `bg-bg`, `text-fg`, `text-muted`, `text-accent`, `border-border` (and any other colour utility on those five names, such as `decoration-accent` or `outline-border`), `font-sans`, `font-serif`, `font-mono`, `text-display`.
- Reach chart colours through CSS variables: `var(--chart-1)` in Recharts/visx props, or Tailwind's variable shorthand such as `fill-(--chart-1)` and `stroke-(--chart-grid)`.
- Use the `dark:` variant only when a token can't do the job. It follows the toggle first, then the OS, the same rule as the tokens.
- Label placeholder projects and synthetic data visibly.

### Don't:
- Don't use Tailwind's default palette. It is switched off (`--color-*: initial`), so `bg-white` or `text-zinc-600` produce nothing.
- Don't put mono type, grid paper, terminal styling or neon in the page chrome. Technical accents live inside charts only.
- Don't use bees, honeycomb, hexagons, yellow-and-black or anything else drawn from the name.
- Don't use cards with shadows, rounded corners, gradients or glass.
- Don't put series colours on text.

## Decision log

Decisions made without a human, from the spec, in the session that set direction (2026-12-01):

1. **World: exhibition catalogue.** Seven grounded candidates were ranked by resonance: data-journalism long-form feature, scientific journal figure plates, statistical yearbook, exhibition catalogue with wall labels, Swiss poster grid, auction catalogue, field notebook. Impeccable's roll (`seed:752a3ca5f1a0d309`) assigned candidate 4. It fits the pinned brief: it is editorial, it confines data styling to the plate, and it is the Experience mode's "work leads". My own top pick, the data-journalism feature, was not chosen. It sits squarely in the familiar "broadsheet hairlines + italic serif + mono labels" look that every model ships for this category.
2. **Challenger verdicts.** All six dealt catalog worlds were declined on audience fit and product clarity (ANSI bulletin board, drum-machine step row, sleeping-city fold, mesophotic dive, couture doll atelier, civic-bureau prospectus). Each donated one discipline, already written into this file:
   - Civic-bureau prospectus: *all colour spent on one object*, which became the Plate Rule.
   - Couture atelier: *one reserved colour for the chosen look*, which became the accent marking only the selected thing.
   - ANSI bulletin board: *colour is scarce and earned*, which means one series uses one colour.
   - Mesophotic dive: *one vertical axis rules every line*, which became the case-study left column of numbered sections.
   - Drum-machine step row: *the page's one unbroken line*, which became the checklist as a single ruled list.
   - Sleeping-city fold: *each district keeps its hue*, which became the Fixed Order Rule (a project keeps its chart slot).
3. **Light and dark.** This is a reading site visited at a desk in daylight and on a phone at night. Both themes are first-class, and the OS decides until the visitor chooses.
4. **Ground colours.** Cool gallery white and an unlit-gallery near-black, chosen to avoid the cream-paper default.
5. **Accent: ultramarine.** A gallery spot colour with a different job from chart blue (a different hue and a much darker light step). Used sparingly enough that it never reads as a series.
6. **Fonts.** Archivo, because its width axis gives catalogue title pages and labels from one family. Source Serif 4, because optical sizes and a real italic carry long case studies and the accent word. Fragment Mono, because a grotesque-shaped mono sits quietly beside Archivo inside charts. Geist (create-next-app's default) was replaced. It had been flagged as overused.
7. **Chart palette.** The dataviz reference palette, in a validated order, with light steps darkened to clear 3:1 contrast on the light ground. Validator output is recorded under Colors.
8. **Process substitutions.** No human was available. The init interview, the decision page and comp generation were skipped (no image generation was available, so the build is code-led). PRODUCT.md records inferred facts as inferred. The direction contract lives in `.impeccable/surfaces/src-app-page-tsx.md`. The `.impeccable/design.json` sidecar is deferred to the finish documenter, because no components exist yet to snapshot.
