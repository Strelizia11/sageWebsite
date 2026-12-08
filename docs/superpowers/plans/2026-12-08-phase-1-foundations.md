# Phase 1: Foundations Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give the public site one set of design tokens (colour, layout, type, motion), a 12 px type floor, 44 px tap targets, a reduced-motion rule that keeps colour changes, and a sticky header without the top strip.

**Architecture:** All tokens live in the single `:root` block at the top of `src/app/academic.css`; the dead `:root` in `globals.css` goes. Existing rules are edited in place to read the tokens, and the overrides that fight them (per-breakpoint heading sizes, `.wrap` widths, header rules in both files) are deleted. The header block is rewritten phone first (`min-width` queries at 640 and 1024 px). No route, data, authentication or publishing code changes.

**Tech Stack:** Next.js 16.4 App Router, React 19.3, native CSS (`globals.css` then `academic.css`, imported by `src/app/layout.tsx`), Playwright (Edge) for end-to-end checks.

**Spec:** `docs/superpowers/specs/2026-12-08-ui-ux-responsive-design.md` (sections 5, 6 "Header", 9, 10 and 13, phase 1).

## Global Constraints

- Ranges: phone under 640 px, tablet 640 to 1023 px, desktop 1024 to 1439 px, wide 1440 px and up; content capped at 1200 px; gutters 20 / 32 / 48 px.
- Type: display 34 → 56 to 60 px; page title 30 → 44; section heading 24 → 32; item title 18 → 20; body 16 / 1.6 (articles 17 / 1.7); meta 14 / 1.5; label 12 px uppercase 0.08em 600; button 15 px 600; nav 14 px. Manrope for headings, DM Sans for the rest, no Georgia. Tabular figures for dates.
- Header: sticky, 64 px on phones and 72 px on desktop; seal 36 / 40 px; menu button 44 x 44; top strip removed; current page marked by a 2 px gold line (`aria-current`).
- Motion: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`; press `scale(0.98)` for 120 ms; hover 150 ms in, 120 ms out, only under `(hover: hover) and (pointer: fine)`; never `transition: all`, never `ease-in`.
- Reduced motion keeps colour and opacity changes (at most 150 ms) and drops movement; it replaces both global `transition: none !important` rules. The seal ripple stays still under reduced motion (`animation-name: none`).
- Focus: 3 px solid `#846515`, offset 4 px, never under the sticky header. Tap targets at least 44 x 44 px.
- Status colours: `#1f7a4d` on `#e8f5ee`, `#8a5a00` on `#fff4dc`, `#b42318` on `#fdecea`, `#5f697c` on `#eef1f6`. Gold never carries text on white; gold-toned text on light grounds uses `#846515`.
- New CSS is phone first. Old `max-width` rules are retired only where they set a property this phase now owns.
- Out of scope here: nav order and grouped menu (phase 2), hero copy and the ring playing once (phase 3), listings, details, people pages and admin layouts (phases 4 to 8).

## Review Focus

- **320 px phones:** the header (seal, wordmark, menu button) and every page fit without sideways scrolling after the type sizes grow.
- **1024 px laptops:** the desktop navigation, "Contact us" button and wordmark fit on one row of the 72 px header.
- **Keyboard users after scrolling:** a focused control or an anchor target never sits under the sticky header; the scroll padding is the header height plus 8 px so the 7 px focus ring also clears it.
- **The open phone menu while scrolled:** it stays attached under the sticky header and scrolls inside itself.
- **Admin pages:** they share `globals.css`; the admin sidebar brand and tables keep working while their small labels rise to 12 px.

---

### Task 1: Failing end-to-end checks

**Files:**
- Create: `tests/e2e/foundations.spec.ts`

**Interfaces:**
- Produces: the checks every later task must turn green. Routes: `/`, `/news`, `/examinations`, `/results`, `/activities`, `/officers`, `/members`, `/about`, `/contact`, `/admin/login`.

- [ ] **Step 1: Write the checks**

| Test | Assertions |
|---|---|
| `header is sticky and the top strip is gone` | at 390 and 1440: `.topline` count 0; header height 64 / 72; after `scrollTo(0, 900)` the header's `top` is 0 |
| `scroll padding clears the header and its focus ring` | `scroll-padding-top` ≥ header height + 7 |
| `text is never smaller than 12 px` | every visible text node on every route at 390 and 1440 has computed `font-size` ≥ 12 |
| `type follows the scale` | 390: home h1 34, `/news` h1 30, home section h2 24, body 16, `.button` 15, footer label 12 / uppercase / 0.96 px tracking; 1440: home h1 60, `/news` h1 44, h2 32, nav link 14 (±0.5) |
| `controls are at least 44 by 44 px` | at 390 (menu open) and 1440, every visible link, button, select and input outside article text, measured by its label for checkboxes, is ≥ 44 x 44 |
| `focus ring is 3 px dark gold` | first Tab target has `outline: 3px solid rgb(132, 101, 21)` |
| `reduced motion keeps colour and drops movement` | reduce: `.button` `transition-property` has no `transform`, every duration ≤ 0.15 s, a hovered `.content-card` keeps `transform: none`; no preference: `.button` transitions `transform` and the hovered card moves up 2 px |

- [ ] **Step 2: Run them and confirm they fail**

Run: `npx playwright test tests/e2e/foundations.spec.ts`
Expected: FAIL on the top strip, header height, text size, type scale, tap target and reduced-motion checks.

### Task 2: One token block and layout tokens

**Files:**
- Modify: `src/app/academic.css` (`:root`), `src/app/globals.css` (`:root`, `.wrap`, `body`)

- [ ] Delete the `globals.css` `:root`. Extend the `academic.css` `:root` with `--white`, `--focus`, `--surface-quiet #f8f9fc`, `--surface-section #f3f5f9`, the eight status tokens, `--gutter` (20 / 32 at 640 / 48 at 1024), `--content-max: 1200px`, `--header-h` (64 / 72 at 1024), `--measure: 68ch`, `--measure-intro: 60ch`, `--section-space` (48 / 64 / 96), `--tap: 44px`, and the type and motion tokens below. Remove `--ease`.
- [ ] `.wrap { width: min(var(--content-max), 100% - 2 * var(--gutter)) }`; delete the other `.wrap` widths; the page-heading rule under the title starts at the same edge.

### Task 3: Type scale

**Files:**
- Modify: `src/app/globals.css`, `src/app/academic.css`

- [ ] Tokens (fluid between 390 and 1024 px, display continues to 1440): `--text-display: clamp(34px, 20.47px + 3.47vw, 56px)` then `clamp(56px, 46.15px + 0.9615vw, 60px)` at 1024; `--text-title: clamp(30px, 21.39px + 2.21vw, 44px)`; `--text-section: clamp(24px, 19.08px + 1.262vw, 32px)`; `--text-item: clamp(18px, 16.77px + 0.3155vw, 20px)`; `--text-body: 16px`; `--text-article: 17px`; `--text-meta: 14px`; `--text-label: 12px`; `--text-button: 15px`; `--text-nav: 14px`; line heights and `--tracking-label: 0.08em`.
- [ ] Base roles read the tokens: `body`, `h1` (page title), `.academic-hero h1` (display), `h2`, `h3`, `.public-site .prose` (article, 68ch), `.lede` (60ch), `.eyebrow` (label), `.meta` (meta, type span as label, tabular figures), `time` (tabular figures), `.button` (15 px, 48 px tall), `.text-link`, `.nav`. Delete the heading-size overrides that fight them (`.page-heading h1`, `.article-title h1`, `.public-site h2`, `.section-title h2`, `.academic-grid h2`, `.community-banner h2`, the hero h1 breakpoints).
- [ ] Raise every size under 12 px to its role (labels 12, small text 14). Georgia goes from `em`, `.value-number` and `.avatar-placeholder`.

### Task 4: Motion tokens and the reduced-motion rule

**Files:**
- Modify: `src/app/academic.css`, `src/app/globals.css`

- [ ] Tokens: the three curves, `--dur-press: 120ms`, `--dur-hover-in: 150ms`, `--dur-hover-out: 120ms`, `--dur-menu-in: 200ms`, `--dur-menu-out: 150ms`, `--dur-sheet-in: 300ms`, `--dur-sheet-out: 200ms`, `--press-scale: 0.98`.
- [ ] Controls transition colour, background, border, underline and shadow only (120 ms out, 150 ms in). Press scale on `.button` and `.menu-button`, and the card lift and arrow nudge, live inside `(prefers-reduced-motion: no-preference)`; hover movement also needs `(hover: hover) and (pointer: fine)`.
- [ ] Under `reduce`: menu and sheet durations drop to 150 ms and every element's `transition-property` is limited to colour, opacity and shadow. Delete both old global rules and the button `translateY` hovers.

### Task 5: Focus and tap targets

**Files:**
- Modify: `src/app/globals.css`, `src/app/academic.css`

- [ ] One focus rule: `:is(a, button, input, select, textarea, summary, [tabindex]):focus-visible { outline: 3px solid var(--focus); outline-offset: 4px }`; delete the `#b58c24` duplicate.
- [ ] `html { scroll-padding-top: calc(var(--header-h) + 8px) }`.
- [ ] 44 px minimums for footer links, pagination, filter checkbox labels and any other control the Task 1 check reports.

### Task 6: Sticky header without the top strip

**Files:**
- Modify: `src/components/header.tsx`, `src/app/academic.css`, `src/app/globals.css`

- [ ] `header.tsx`: delete the top strip and the fragment; seal attributes 40 x 40; mark the current link with `aria-current` only; close the menu when `(min-width: 1024px)` starts matching instead of `innerWidth > 950`.
- [ ] Delete every `.topline`, `.header`, `.nav`, `.menu-button`, `.contact-link` and `.brand small` rule in both files, keeping the base `.brand` rules the admin sidebar uses. Add one phone-first header block: sticky at `top: 0`, `z-index: 30`, `height: var(--header-h)`, padding aligned to the content edges; seal 36 px, wordmark only; 44 x 44 menu button; the open menu under the header (`top: 100%`, scrolls inside itself). At 1024 px: seal 40 px, links in a row at 14 px, a 2 px `#b58b24` line under `[aria-current="page"]`, and "Contact us" as an outline button.

### Task 7: Verify

- [ ] `npx playwright test` (all e2e), `npm test`, `npm run typecheck`, `npm run build`: all pass.
- [ ] Look at 320, 390, 768, 1024 and 1440 px: header, homepage, a listing, Officers. Fix what one look shows before looking again.
