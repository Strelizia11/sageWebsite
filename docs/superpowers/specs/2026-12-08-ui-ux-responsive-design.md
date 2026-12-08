# UDD-SAGE UI/UX plan: phone and desktop

Date: 2026-12-08
Status: Approved by the user on 2026-12-08, including every call in section 14 and the copy in section 11. Calls 9 to 12 were approved after the homepage build. Phase 1 (foundations) is built and committed. Phase 3 (homepage) was built next, ahead of phase 2, with the pen and the extra homepage sections the user asked for.
Scope: every public page and the admin area, at phone, tablet and desktop widths.
Inputs: `PRODUCT.md`, `DESIGN.md`, `docs/superpowers/specs/2026-10-26-academic-ui-design.md`, the current code, and the running site at 375 px and 1440 px. Supabase was not connected, so every content area was seen in its empty state. Admin screens were reviewed from code only.
Skills applied: Impeccable (modes, adapt, shape), Taste (copy, layout, motion), UI/UX Pro Max (accessibility, touch, navigation, forms) and Emil Kowalski's design engineering (motion). Section 4 lists where they disagree and what this plan chose.

## 1. Direction

Keep the identity and rebuild the experience around it. The seal, the navy, white and gold palette, Manrope headings and DM Sans text stay as `DESIGN.md` records them. What changes is how the site behaves:

- It leads with real, current information (the next examination, the latest results, news) instead of slogans.
- It is designed phone first, because most scholars will open it from a phone.
- Phone and desktop share one set of components, tokens and content order; only the arrangement changes.
- Motion is limited to feedback, one homepage entrance (the pen draws itself as part of it) and the seal's ring.

The site should read as the official office of a serious student organization: orderly, quick to scan and trustworthy. It is not a marketing landing page.

Why refine instead of redesign: `PRODUCT.md` confirms the seal-led professional identity and records that the illustrated direction was rejected. The problems found below are about hierarchy, phone layout, empty states and copy, not about the look.

**Signature detail.** Two marks are taken from the seal, both in gold.
- **The ring.** It plays once on the homepage, and the same gold line marks the current page in the navigation and the top edge of date blocks.
- **The pen.** The seal's fountain-pen nib is laid on its side under the homepage brand line. Its slit runs on as a gold line that ends at the seal's four-point star. It draws itself once per session, and it appears nowhere else, so it stays special.

Nothing else in gold is decorative.

## 2. Visitors and their tasks

| Visitor | Wants | Usual device | Impeccable mode |
|---|---|---|---|
| Scholar taking an examination | date, time, venue and reminders; the results file | phone | Read, Operate |
| Member | activities, their committee, the officers | phone | Read |
| Prospective member, parent, faculty | what UDD-SAGE is, who leads it, how to reach it | phone or desktop | Read |
| Officer with admin access | publish and correct content quickly, sometimes from a phone | desktop and phone | Operate |

Top tasks, most frequent first: check the next examination, get results, read an announcement, see upcoming activities, find the officers or a committee, find a member, contact the association.

The device split is an assumption. Check it against real traffic once the site is live.

**Success test**

- On a 390 x 844 phone, the next examination's date and a button to its details are visible on the homepage without scrolling.
- The menu is reachable from any scroll position on any page.
- Every tap target is at least 44 x 44 px, and no text is smaller than 12 px.
- A page with no published content shows one short, plain message, not a wall of empty boxes.
- Nothing moves for longer than 5 seconds.

## 3. What the review found

1. **Phone hero is too tall.** It is about 1.5 screens, so the seal and its caption fall below the first screen, and the two hero actions share one cramped row.
2. **Headings are slogans.** "Scholars today. Leaders for tomorrow.", "A little preparation. A world of possibility." and "Coming together" don't say what each section holds.
3. **Repetition and empty space.** Examinations and results appear three times on the homepage (hero link, quick-link strip, examination band), while news and activities sit in large empty boxes.
4. **Header scrolls away.** On long pages such as Members or an article, the menu is a full scroll away. A 32 px strip above the header repeats the university name and motto.
5. **Small phone menu.** It is a two-column drop-down with no grouping, laid over the page.
6. **Long phone filters.** On Members, five fields and a button stack up before the first result, and department and batch are free-text boxes.
7. **Pop-up for an empty page.** The Examinations page opens a pop-up on load when no schedule exists.
8. **Text too small.** Labels, the top strip and the footer use 10 px text, navigation 12 px and buttons 13 px.
9. **Mixed type and glyphs.** Gold Georgia numerals mark the committees, ✦ stands in for missing photos, and text arrows (← → ↗ ↓) sit beside Lucide icons. "UNIVERSIDAD DE DAGUPAN ↗" looks like a link but isn't one.
10. **Motion.** The seal's rings loop forever on a 14 s cycle with no way to stop them, which is a WCAG 2.2.2 risk. Reduced-motion mode removes every transition, including harmless colour changes.
11. **Two competing stylesheets.** `globals.css` and `academic.css` (about 2,900 lines together) define the same tokens with different values, and later rules override earlier ones. Media queries are desktop first, at 1150, 950 and 650 px.
12. **Vacant officer cards.** With no officers assigned, the Officers page shows eight "Position vacant" cards and four committee cards that say "Position vacant" twice.

## 4. Where the skills disagree, and what this plan does

| Skill says | Project says | Plan |
|---|---|---|
| Taste: photographs lead every screen; use licensed stand-ins | `PRODUCT.md`: no invented people or campus photography | Only real photos uploaded through the dashboard (activity covers, galleries, portraits). Where none exists, the layout changes (text-only card, date block, initials) instead of showing filler art. |
| UI/UX Pro Max: serif "university" type (EB Garamond, Crimson Text) and a portfolio grid | `DESIGN.md`: Manrope and DM Sans; no decorative display font | Keep Manrope and DM Sans. Use UI/UX Pro Max for its accessibility, touch, navigation and form rules, not its style pick. |
| Taste: one section per screen, hero alone on the first screen, scroll "moments" | Impeccable: listings, articles and directories are Read and Operate surfaces where familiar patterns win; atmospheric motion was rejected | Screen-sized sections and a first-screen hero on the homepage only. No scroll moments: the seal's ring and the pen are the only signature motion, and both play once on load. |
| Taste: no all-caps labels | `DESIGN.md`: uppercase eyebrows | One uppercase label style, at 12 px, for metadata only (type, date, status). Decorative uppercase lines go. |
| Taste: anything moving over 5 s needs a pause control | `DESIGN.md`: the rings have no controls, as you asked | The rings play once on load, in under 5 s, then rest as one still ring. No control is needed because nothing loops. Approved 2026-12-08. |
| Emil: press scale 0.97; Taste: 0.985 plus 1 px | — | 0.98 for 120 ms, everywhere. |

## 5. Layout system

### 5.1 Screen ranges

| Range | Width | Content columns | Side gutter | Navigation |
|---|---|---|---|---|
| Phone | under 640 px | 1 | 20 px | menu button, full-screen menu |
| Tablet | 640 to 1023 px | 2 | 32 px | menu button, full-screen menu |
| Desktop | 1024 to 1439 px | 3 (12-column grid) | 48 px | full navigation |
| Wide | 1440 px and up | 3, content capped at 1200 px | auto | full navigation |

New CSS is written phone first (`min-width` queries). The old 1150, 950 and 650 px `max-width` rules are retired component by component as each one is rebuilt, not in one rewrite.

### 5.2 Spacing and widths

- **Homepage section spacing:** 48 px on phones, 64 px on tablets, 96 px on desktop. Sections are separated by space or a full-width change of background, never by a hairline plus a box.
- **Reading width:** article text is at most 68 characters wide; page introductions at most 60.
- **Header:** sticky, 64 px tall on phones and 72 px on desktop, with `scroll-padding-top` set to its height so anchors and keyboard focus never land under it.
- **Safe areas:** anything fixed to the bottom (the filter sheet, the admin save bar) pads with `env(safe-area-inset-bottom)`.

### 5.3 Type

| Role | Phone | Desktop | Weight | Use |
|---|---|---|---|---|
| Display | 34 px / 1.1 | 56 to 60 px / 1.08 | 800 | homepage h1 only |
| Page title | 30 px / 1.15 | 44 px / 1.12 | 700 | h1 on every other page |
| Section heading | 24 px / 1.2 | 32 px / 1.2 | 700 | h2 |
| Item title | 18 px / 1.3 | 20 px / 1.3 | 700 | cards, rows, h3 |
| Body | 16 px / 1.6 | 16 px / 1.6 (articles 17 px / 1.7) | 400 | all reading text |
| Meta | 14 px / 1.5 | 14 px / 1.5 | 500 | dates, venues, counts |
| Label | 12 px, uppercase, 0.08em tracking | same | 600 | type, status, group names |
| Button and nav | 15 px | 15 px (nav 14 px) | 600 | controls |

Headings use Manrope and everything else DM Sans. Georgia is removed. Dates and times use tabular figures where the font has them. Sizes between phone and desktop use `clamp()`.

### 5.4 Colour

The `DESIGN.md` tokens stay. The rules for using them:

- **Gold is for marks on navy:** the hero action, the ring, the pen, the current-page line, date-block edges. On the navy hero these use the lighter `--gold-on-navy` `#e4c36f` (9.8:1 on navy), which also colours the brand line. On white, gold never carries text. Gold-toned text or icons on light grounds use the focus gold `#846515`, which is 5.4:1 on white.
- **Navy** is the primary action colour on light grounds. **Muted** `#5f697c` is 5.5:1 on white and 5.0:1 on the section surface.
- **Status colours** are new tokens:

| Status | Text | Ground | Contrast |
|---|---|---|---|
| Upcoming, Published | `#1f7a4d` | `#e8f5ee` | 4.7:1 |
| Draft, Changed | `#8a5a00` | `#fff4dc` | 5.4:1 |
| Cancelled, Error | `#b42318` | `#fdecea` | 5.8:1 |
| Past, Archived | `#5f697c` | `#eef1f6` | 4.9:1 |

### 5.5 Shape and depth

- **Radii stay:** buttons 5 px, icons 6 px, surfaces 8 px, round avatars and pills. Phone bottom sheets get 16 px top corners, the same exception `DESIGN.md` already makes for the dialog.
- **Depth comes from borders and background changes.** Only a linked card gets a hover shadow, and only on devices with a mouse or trackpad.

## 6. Shared components

| Component | Phone | Desktop | Notes |
|---|---|---|---|
| Header | seal 36 px, "UDD-SAGE", menu button 44 x 44 | seal 40 px, lockup, 7 links, "Contact us" outline button | Sticky. The top strip is removed. The current page gets a 2 px gold line under its link (`aria-current`). |
| Menu | full-screen sheet under the header, grouped (section 7) | — | Rows 52 px tall. The menu button turns into Close. Focus moves to the first link. Escape or Close returns focus. Page scroll is locked while open. |
| Buttons | full width when stacked, 48 px tall | 48 px tall | Primary (navy), hero (gold, on navy only), secondary (outline), text link with arrow. Labels are a verb plus an object. |
| Card | full width; text-only when there is no cover | 3 across, cover 3:2 | One card style. The whole card is one link, with no "Read more" inside it. |
| Date block | 56 px wide | 64 px wide | Day number in Manrope 28 or 32 px, month as a label, gold top edge. Used by examinations and activities. |
| Key-facts panel | under the title | sticky right column | Status, date and time (PHT), venue, linked exam or results, downloads. |
| Status badge | same | same | Upcoming, Today, Past, Cancelled, Archived; Draft and Published in admin. |
| Segmented control | full width | inline | 2 or 3 options, each a link that sets the URL query, so it works without JavaScript. 44 px tall; active option filled navy. |
| Filters | search box plus a "Filters" button opening a bottom sheet | one row: search, selects, button | Each active filter shows as a removable chip, plus "Clear all" and a result count. |
| Empty state | inline row, or a panel with an action | same | Two sizes only. Plain words (section 11). Never a pop-up. |
| Loading skeleton | shaped like the page's list | same | One `loading.tsx` per route group. Gentle opacity pulse, off under reduced motion. |
| Avatar | 48 px in rows | 96 to 120 px in cards | Real photo (1:1), otherwise initials on a navy tint. A vacant post gets a dashed outline and "Vacant". |
| Pagination | Previous, page n of m, Next | same | 44 px targets. Lucide arrows instead of text arrows. |
| Announcement bar | one line under the header | same | The newest important announcement, linked. Homepage only, static: no ticker, no rotation. |
| Footer | two link columns, 44 px rows | brand plus three link columns | Columns match the menu groups. Admin sign-in is small. Legal row has the year. |

Icons are Lucide everywhere. The ✦ placeholders and text arrows are replaced.

## 7. Information architecture and navigation

The menu is grouped by what visitors come for. The routes don't change.

- **Examinations:** Schedules (`/examinations`), Results (`/results`)
- **Updates:** News and announcements (`/news`), Activities (`/activities`)
- **Organization:** About (`/about`), Officers and committees (`/officers`), Members (`/members`), Contact (`/contact`)

Desktop order: Examinations, Results, News, Activities, About, Officers, Members, then the "Contact us" button. Today's order (About first, Examinations fifth) puts the most-used pages last.

**No bottom tab bar on phones.** The site has eight destinations and people visit it rather than live in it. A full-screen grouped menu plus the homepage examination tiles gives exams and results one tap from home, without taking 56 px off every phone screen. Revisit this if traffic shows most visits go straight to examinations or results.

```text
PHONE 390 px - menu open
+--------------------------------+
| (o) UDD-SAGE         [ Close ] |
+--------------------------------+
| EXAMINATIONS                   |
| Schedules                    > |
| Results                      > |
|                                |
| UPDATES                        |
| News and announcements       > |
| Activities                   > |
|                                |
| ORGANIZATION                   |
| About                        > |
| Officers and committees      > |
| Members                      > |
| Contact                      > |
|                                |
| 52 px rows, full screen;       |
| the page behind is locked      |
+--------------------------------+
```

## 8. Page plans

### 8.1 Homepage

> **Superseded on 2026-12-08.** The user chose a scroll journey through the seal's pen for the homepage. The hero, tiles and seal described below are the earlier design. The built page is `src/app/(public)/page.tsx`, with `src/components/pen-journey.tsx` and `src/components/ink-mark.tsx`. The job below still applies, and so does the rule that empty sections are hidden. The "On this site" guide was dropped.

**Job:** show that this is the official UDD-SAGE site and what is happening now.

**Order:**
1. Announcement bar, only when an important announcement is published.
2. Hero, with identity and the "what's next" tiles. It fills the first screen at every width.
3. News and announcements, the latest three.
4. Upcoming activities, the next three.
5. Mission and vision, from site settings.
6. Officers and committees: the four committees, plus the current term's leaders when a term exists.
7. On this site: a short guide to the main sections.
8. Useful links, only when set in site settings.
9. Footer.

**Hero content:**
- **h1:** "Scholars' Association for Greater Excellence".
- **University line,** below the h1: "Universidad de Dagupan". Impeccable bans a kicker above a heading, so the name moved under it.
- **Gold brand line,** the page's one slogan: "Scholars today. Leaders for tomorrow."
- **Pen rule,** under the brand line: the seal's nib on its side, a gold line and the seal's star (section 1). It is decorative and hidden from screen readers. It is up to 26 rem wide, and the nib is 56 px on phones and 72 px from 1024 px.
- **Introduction:** the editable text from site settings.
- **Primary action:** "View exam details" when an examination is scheduled (it opens that examination), otherwise "See exam schedules".
- **Secondary action:** "About UDD-SAGE" as a text link.
- **Three status tiles:**
  - Next examination: date, time PHT and venue, or "No examination scheduled yet".
  - Latest results: title and date, or "No results published yet".
  - Next activity: date and title, or "No upcoming activities".

  Each tile links to its item, or to its list when there is none.

```text
DESKTOP 1440 x 900 - homepage
+------------------------------------------------------------------------------+
| (o) UDD-SAGE      Exams  Results  News  Activities  About  ...  [Contact us] |
+------------------------------------------------------------------------------+
| (!) Announcement: <newest important announcement title>                   -> |
+------------------------------------------------------------------------------+
| NAVY GROUND                                                                  |
|                                                                              |
|   Scholars' Association                                 .--------.           |
|   for Greater Excellence                              /            \         |
|   Universidad de Dagupan                             |     SEAL     |        |
|   Scholars today. Leaders for tomorrow.              |    340 px    |        |
|   [nib]=========== gold line ===========*             \            /         |
|   <introduction from site settings,                     '--------'           |
|    two lines at most>                                  rings play once       |
|   [ View exam details ]   About UDD-SAGE ->                                  |
|                                                                              |
|   +----------------------+ +----------------------+ +----------------------+ |
|   | Next examination   > | | Latest results     > | | Next activity      > | |
|   | <date>, <time> PHT   | | <result title>       | | <date>               | |
|   | <venue>              | | Published <date>     | | <activity title>     | |
|   +----------------------+ +----------------------+ +----------------------+ |
|~~~~~~~~~~~~~~~~~~~~~~ first screen ends at 1440 x 900 ~~~~~~~~~~~~~~~~~~~~~~~|
| News and announcements                                           All news -> |
| +----------------------+ +----------------------+ +----------------------+   |
| | <cover 3:2>          | | <cover 3:2>          | | ANNOUNCEMENT  <date> |   |
| |                      | |                      | | <title>              |   |
| | NEWS . <date>        | | NEWS . <date>        | | <excerpt, 3 lines>   |   |
| | <title>              | | <title>              | | (text-only card)     |   |
| +----------------------+ +----------------------+ +----------------------+   |
|                                                                              |
| Upcoming activities . Mission and vision . Officers and committees .         |
| On this site . Useful links . footer                                         |
+------------------------------------------------------------------------------+
```

On desktop the hero fills the screen below the header and announcement bar, between 600 and 860 px tall. The seal sits in the right column at 340 px. Tablet keeps two columns with a 220 px seal and three tiles across from 768 px.

```text
PHONE 390 x 844 - homepage
+--------------------------------+
| (o) UDD-SAGE               [=] |
+--------------------------------+
| NAVY GROUND                    |
| (seal)                         |
| Scholars' Association for      |
| Greater Excellence             |
| Universidad de Dagupan         |
| Scholars today. Leaders for    |
| tomorrow.                      |
| [nib]====== gold line ======*  |
| +----------------------------+ |
| | Next examination         > | |
| | <date>, <time> PHT         | |
| | <venue>                    | |
| +----------------------------+ |
| [ View exam details -> ]       |
| About UDD-SAGE ->              |
| <introduction from settings>   |
|~~~~~~ first screen ends ~~~~~~~|
| +----------------------------+ |
| | Latest results           > | |
| | <result title>             | |
| +----------------------------+ |
| | Next activity            > | |
| | <activity title>           | |
| +----------------------------+ |
+--------------------------------+
| News and announcements         |
| NEWS . <date>          +-----+ |
| <title>                |thumb| |
|                        +-----+ |
| All news ->                    |
+--------------------------------+
```

On phones everything stays on the navy ground, in one column. The first screen holds:
- the 64 px seal
- the h1, the university line and the brand line
- the pen
- the next-examination tile and both actions

The introduction, latest results and next activity follow directly after. Content order matches desktop; only the arrangement changes.

**Empty rules.**
- **Always shown:**
  - The status tiles, because "No examination scheduled yet" is itself information.
  - Officers and committees, because the four committees are fixed in `src/lib/domain.ts`, so it is never empty.
  - On this site.
- **Hidden when empty:** News, Activities, Mission and vision, and Useful links.

A brand-new site with no content is therefore the hero, Officers and committees, On this site and the footer, not a page of empty boxes.

**Mission and vision.** This section shows the two texts from site settings, with a link to "About UDD-SAGE". They stack on phones and sit side by side from 768 px. A text that is empty is left out, and the section is hidden when both are empty.

**Officers and committees.** On the left are the heading, one line of text and a "Meet the officers" button. On the right are the four committees. When a current term exists, it adds the term's name and its President and Executive Vice President (photo or initials, name, title). From 1024 px the two sides sit in 5 : 7 columns.

**On this site.** Six rows, each linking to a section with the one-line description that section already uses:
- Examinations
- Results
- News and announcements
- Activities
- Member directory
- About UDD-SAGE

They take one column on phones, two from 768 px and three from 1024 px.

### 8.2 Listing pages: Examinations, Results, News, Activities

**Structure:** page title and one-line description, then controls, then the result line (count and active-filter chips), then items, then pagination (12 per page, as now).

| Page | Always-visible control | Inside Filters (phone sheet, desktop row) | Default |
|---|---|---|---|
| Examinations | Upcoming, Past | search, show archived | Upcoming |
| Activities | Upcoming, Past | search, show archived | Upcoming |
| News | All, News, Announcements | search, show archived | All |
| Results | — | search, examination, year, show archived | newest first |

The "Collection: Latest / Archive" select becomes a "Show archived" checkbox.

**Items by type:**
- **Examinations:** date-led rows with the date block, title, time PHT, venue and status badge. The whole row is the link.
- **Activities:** cards with a 3:2 cover on desktop. On phones, rows with an 88 px square thumbnail on the right.
- **News:** cards with a cover, or text-only cards (label, date, title, three-line excerpt). On phones, rows with a thumbnail on the right when a cover exists. Announcements carry an "Announcement" label.
- **Results:** rows with the title, linked examination, publication date and a "PDF" download marker.

```text
DESKTOP - Examinations list
+------------------------------------------------------------------------------+
| Examinations                                                                 |
| Schedules, venues and reminders for each examination.                        |
|                                                                              |
| [ Upcoming | Past ]  [ Search examinations .... ]  [ ] Archived  [Search]    |
|                                                                              |
| <n> examinations, upcoming                                                   |
| ---------------------------------------------------------------------------- |
|  <dd>  | <Examination title>                      <time> PHT   [Upcoming]  > |
|  <MON> | <venue>                                                             |
| ---------------------------------------------------------------------------- |
|  <dd>  | <Examination title>                      <time> PHT   [Cancelled] > |
|  <MON> | <venue>                                                             |
| ---------------------------------------------------------------------------- |
|                                                                              |
|                                            < Previous   Page n of m   Next > |
+------------------------------------------------------------------------------+
```

```text
PHONE - Examinations list
+--------------------------------+
| Examinations                   |
| Schedules, venues, reminders.  |
| [   Upcoming   |     Past    ] |
| [ Search ......... ] [Filters] |
| Archived (x)      Clear all    |
| <n> examinations               |
+--------------------------------+
| <dd>   <Examination title>   > |
| <MON>  <time> PHT . <venue>    |
|        [Upcoming]              |
+--------------------------------+
| <dd>   <Examination title>   > |
| <MON>  <time> PHT . <venue>    |
|        [Cancelled]             |
+--------------------------------+
| < Prev   Page n of m   Next >  |
+--------------------------------+
```

```text
PHONE - filter sheet (Results page)
+--------------------------------+
| (page behind is dimmed)        |
|                                |
| +----------------------------+ |
| | Filters                [x] | |
| |                            | |
| | Examination                | |
| | [ All examinations     v ] | |
| | Year                       | |
| | [ <year>                 ] | |
| | [ ] Show archived          | |
| |                            | |
| | Clear all   [Show results] | |
| +----------------------------+ |
+--------------------------------+
```

- **Filter sheet:** it is a native `<dialog>`, so focus stays inside and Escape closes it. "Show results" stays pinned to the sheet's bottom.
- **Phone search:** the search box submits on Enter.
- **Desktop:** the filters stay one row with a submit button, so they keep working without JavaScript.
- **No matches:** "No examinations match these filters", with a "Clear filters" button.
- **No content at all:** an inline panel, for example "No examination schedule has been announced yet." The auto-opening pop-up (`ScheduleNotice`) is removed.

### 8.3 Detail pages

```text
DESKTOP - examination detail
+------------------------------------------------------------------------------+
| <- All examinations                                                          |
| EXAMINATION                                                                  |
| <Examination title>                                                          |
| <excerpt>                                                                    |
| Published <date>                                                             |
|                                                                              |
| +----------------------------------------------+   +-----------------------+ |
| | <cover 16:9>                                 |   | [Upcoming]            | |
| |                                              |   | <weekday, date>       | |
| |                                              |   | <time> PHT            | |
| | <body text, 68 characters wide at most>      |   | <venue>               | |
| |                                              |   |                       | |
| | Instructions                                 |   | Results: <title> ->   | |
| | <text>                                       |   |                       | |
| | Reminders                                    |   | Downloads             | |
| | <text>                                       |   | [PDF] <file> <size> v | |
| |                                              |   +-----------------------+ |
| | Gallery (photos, 4:3)                        |   (key facts stay           |
| |                                              |    in view on scroll)       |
| +----------------------------------------------+                             |
+------------------------------------------------------------------------------+
```

- **Desktop:** a back link, then the title block across the full width (label, h1, excerpt, published date). Below it, a main column (8 of 12) holds the cover (16:9), body, Instructions, Reminders or Highlights, and the gallery. A sticky right column (4 of 12) holds the key-facts panel.
- **Cancelled examination:** a red notice at the top of the key-facts panel, and a "Cancelled" badge beside the title.
- **Archived item:** a grey notice, "Archived. Kept for reference."
- **Printing:** the page prints cleanly, without navigation, footer or buttons, so scholars can print instructions.

```text
PHONE - examination detail
+--------------------------------+
| <- All examinations            |
| EXAMINATION                    |
| <Examination title>            |
| <excerpt>                      |
| +----------------------------+ |
| | [Upcoming]                 | |
| | <weekday, date>            | |
| | <time> PHT                 | |
| | <venue>                    | |
| | Results: <title>         > | |
| +----------------------------+ |
| Downloads                      |
| [PDF] <file name>     <size> v |
+--------------------------------+
| <cover>                        |
| <body>                         |
| Instructions                   |
| Reminders                      |
+--------------------------------+
```

- **Phones and tablets under 1024 px:** the key-facts panel comes straight after the title, before the cover and body, because date and venue are what people open the page for.
- **Downloads:** full-width rows at least 56 px tall showing file name, type and size.
- **Gallery:** two columns, each photo opening at full size.

### 8.4 Officers and committees

```text
DESKTOP - Officers and committees
+------------------------------------------------------------------------------+
| Officers and committees                             Term [ <term name>  v ]  |
|                                                                              |
| +-----------------------------------+  +-----------------------------------+ |
| | (photo)  PRESIDENT                |  | (photo)  EXECUTIVE VICE PRESIDENT | |
| | 120 px   <name>                   |  | 120 px   <name>                   | |
| |          <short bio>              |  |          <short bio>              | |
| +-----------------------------------+  +-----------------------------------+ |
|                                                                              |
| +----------------------+  +----------------------+  +----------------------+ |
| | (ph) <title>         |  | (ph) <title>         |  | (ph) <title>         | |
| |      <name>          |  |      <name>          |  |      Vacant (dashed) | |
| +----------------------+  +----------------------+  +----------------------+ |
| (six officers: two rows of three)                                            |
|                                                                              |
| Committees (navy-tint band)                                                  |
| +----------------+ +----------------+ +----------------+ +----------------+  |
| | Projects and   | | Finance        | | Graphics and   | | Internal and   |  |
| | Development    | |                | | Media Info.    | | External Aff.  |  |
| | Head <name>    | | Head <name>    | | Head <name>    | | Head Vacant    |  |
| | Co-head <name> | | Co-head <name> | | Co-head <name> | | Co-head <name> |  |
| +----------------+ +----------------+ +----------------+ +----------------+  |
+------------------------------------------------------------------------------+
```

- **Term selector:** a select that changes the page as soon as you pick a term, with a button fallback.
- **Officer cards:** a row of two large cards for the President and Executive Vice President, then the six other officers three across.
- **Committees:** four columns. Each shows the committee, its head (with the VP title it comes from) and the co-head. The gold Georgia numerals are removed.
- **No term at all:** one panel, "Officers for the current term will be announced.", replaces the 12 vacant cards.
- **Some posts filled:** vacant posts show as quiet dashed rows, so filled posts stand out.

```text
PHONE - Officers and committees
+--------------------------------+
| Officers and committees        |
| Term [ <term name>       v ]   |
| +----------------------------+ |
| | (ph) PRESIDENT             | |
| | 64   <name>                | |
| |      <short bio>           | |
| +----------------------------+ |
| +----------------------------+ |
| | (ph) EXECUTIVE VICE PRES.  | |
| | 64   <name>                | |
| +----------------------------+ |
| (ph) Secretary . <name>        |
| (ph) Sub-Secretary . <name>    |
| (--) VP, Finance . Vacant      |
| ...                            |
+--------------------------------+
| Committees                     |
| Projects and Development       |
|   Head     <name>              |
|   Co-head  <name>              |
| Finance                        |
|   Head     Vacant              |
|   Co-head  <name>              |
+--------------------------------+
```

### 8.5 Members

- **Desktop:** one filter row (name, committee, department, batch, show archived), then a four-column grid of person cards: photo, name, department and batch, committee pill and bio. Bios are not cut off, because there is no member detail page to read the rest on.
- **Tablet:** three columns.
- **Phone:** a search box plus the Filters sheet, then list rows, which scan faster than tall cards.
- **Department and batch:** become selects filled from published profiles, so visitors don't have to guess spellings. This needs a small query in `src/lib/data.ts` for the distinct values.

```text
PHONE - Member directory
+--------------------------------+
| Member directory               |
| [ Search names ... ] [Filters] |
| Committee: Finance (x)         |
| <n> members                    |
+--------------------------------+
| (ph) <name>                    |
|      <department> . <batch>    |
|      [<committee>]             |
+--------------------------------+
| (AB) <name>   (initials)       |
|      <department> . <batch>    |
+--------------------------------+
| < Prev   Page n of m   Next >  |
+--------------------------------+
```

### 8.6 About

- **Title block:** "About UDD-SAGE" with the full name underneath.
- **Background:** the seal (240 px desktop, 160 px phone, centred) beside or above the background text.
- **Mission and Vision:** side by side on desktop, stacked on phones.
- **Objectives:** full width as a numbered list.
- **Nothing published yet:** one panel ("The association's background, mission and vision will be published here.") instead of three empty cards.

### 8.7 Contact

- **Title:** "Contact UDD-SAGE", then one row per channel: email, location, phone if set, and each social link.
- **Rows:** 56 px tall, with an icon, the channel name and the value or link.
- **Desktop layout:** a short note on the left and the rows on the right.
- **Phone layout:** full-width rows.
- **No contact form,** as the original spec decided.

### 8.8 Loading, errors and not found

- **Loading:** each route group gets a `loading.tsx` skeleton shaped like its content (title, then rows or cards). See `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/loading.md`.
- **Errors:** the error page says what failed in plain words and offers "Try again" and "Go to the homepage".
- **Not found:** the 404 keeps the header and links to the four most-used pages.

### 8.9 Admin

Admin is an Impeccable Operate surface, so standard controls, density and clear states come before expression.

- **Desktop:** the sidebar stays. The current module is marked with `aria-current` and a navy-tint background. The top bar shows the signed-in email, "View site" and "Sign out". In the editor, the form column is at most 760 px wide, with a right column for status, slug, dates and publish actions. The existing sticky action bar stays.
- **Phone:** the horizontally scrolling sidebar strip becomes a top bar with a Menu button that opens the module list in the same full-screen sheet as the public menu. Editors are one column, with a sticky bottom bar ("Save draft", "Publish") padded for the safe area. Delete moves away from Publish and keeps its confirmation. The media library shows two columns and opens the camera or photo picker.
- **Sign-in page:** add space between the "Supabase is not connected" notice and the first field.

```text
PHONE - admin editor
+--------------------------------+
| (o) Admin . News      [ Menu ] |
+--------------------------------+
| Edit news post         [Draft] |
| Title                          |
| [                            ] |
| Excerpt                        |
| [                            ] |
| Body                           |
| [                            ] |
| [                            ] |
| Cover image   [ Choose ]       |
| ...                            |
| Delete post (asks to confirm)  |
+--------------------------------+
| [ Save draft ]  [  Publish  ]  |
| (sticky, above the safe area)  |
+--------------------------------+
```

## 9. Motion

The rules: motion is feedback or orientation, never decoration. Nothing moves because the page scrolled. Everything finishes in under 300 ms except the hero entrance (with the pen), sheets and the ring. One easing family is used throughout.

> **Homepage exception (2026-12-08).** The user chose a scroll-driven homepage hero. As the visitor scrolls, the view zooms through the pen's nib and the headline parts: sideways on wide screens, up and down on tall ones. Then a gold ink line draws down to a star at each section, and each star lights once (250 ms, `--dur-reveal`). This replaces the hero entrance, pen and ring rows below. Under reduced motion the hero is one still screen and the stars only fade.

**Tokens:**
- `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)` for entering and hover.
- `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)` for movement on screen.
- `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)` for sheets.

| What | When | Motion | Time | Why |
|---|---|---|---|---|
| Button, linked card, row | press | `scale(0.98)` | 120 ms | confirms the tap |
| Linked card | hover (mouse only) | lifts 2 px, border darkens, photo scales 1.02 inside its frame | 150 ms in, 120 ms out (photo 400 / 300 ms) | shows it is clickable |
| Text link | hover | underline draws left to right | 150 ms | same |
| Current page | — | static 2 px gold line, no sliding indicator | — | used constantly; nothing to animate |
| Phone menu | open, close | fade plus 8 px drop; no stagger | 200 ms open, 150 ms close | ties the menu to the header |
| Filter sheet | open, close | slides up from the bottom, backdrop fades | 300 ms open, 200 ms close | rises from where the thumb is |
| Segmented control | change | active fill slides | 200 ms | shows which option replaced which |
| Hero entrance | first homepage view in a session (a `sessionStorage` flag, set before first paint) | h1, university line, brand line, introduction and actions fade up 12 px, 60 ms apart; tiles fade in 60 ms apart; the seal is visible from the first paint | 600 ms each (tiles 500 ms); copy and tiles done within 1 s | first impression, not repeated on every return |
| Pen | same | the nib slides 12 px in from the left; the gold line draws out of the nib from left to right (`scaleX`); the star turns 45° and grows from 0.6 as the line reaches it | nib 500 ms from 180 ms, line 700 ms from 300 ms, star 450 ms from 640 ms; done by about 1.1 s | the seal's pen writing the brand line's underline; the delight belongs to the rare first view |
| Seal ring | same | three rings expand once (start 0, 0.6, 1.2 s; 2.8 s each), then one still ring stays | about 4 s, then stops | the signature, under the 5 s limit |
| Skeleton | while loading | opacity pulse 0.55 to 1 | 1.2 s cycle | shows the page is working |
| Admin save toast | after saving | fade plus 8 px rise | 200 ms in, 150 ms out | confirms the save |

- **Hover effects** apply only under `@media (hover: hover) and (pointer: fine)`.
- **Reduced motion** keeps colour and opacity changes (at most 150 ms) but drops movement. The ring shows as one still ring, the hero stands without an entrance, the pen is already drawn and skeletons stop pulsing. This replaces today's global `transition: none !important`.
- **Never:** reveals on scroll, parallax, carousels, tickers, `scale(0)` entrances, `ease-in` on interface elements, or `transition: all`.
- **Optional later:** the card cover grows into the article cover when a card is opened, using React 19.3's `<ViewTransition>`, which works with this Next.js version's App Router (`node_modules/next/dist/docs/01-app/02-guides/view-transitions.md`). The site works the same without it.

## 10. Accessibility and touch checklist

- **Contrast:** text is at least 4.5:1, large text 3:1. Gold is never text on white. Every token pair is checked.
- **Tap targets:** at least 44 x 44 px, with 8 px between them. This includes navigation, chips, pagination and footer links.
- **Focus:** the 3 px dark-gold outline stays, and is never hidden by the sticky header. On the navy hero it turns light gold `#e4c36f` (9.8:1 on navy), because dark gold there is only 3.1:1.
- **Keyboard:** the menu, filter sheet and dialogs keep focus inside, close on Escape and return focus to their trigger.
- **Page structure:** one h1 per page, headings in order, landmarks labelled, the skip link kept.
- **Forms:** visible labels, errors under the field they belong to, entered values kept after a failed save, and `inputmode="numeric"` for the year.
- **Images:** card covers use empty alt text, because the card's link already says the title. Article covers and gallery images use the alt text stored with the upload.
- **Zoom and small screens:** the site works at 320 px wide and at 200% zoom without sideways scrolling.

## 11. Copy changes (approved 2026-12-08)

The rules, from Taste:
- Headings name the thing.
- Buttons are a verb plus an object.
- One slogan per page at most, and never as the h1.
- No "Read more", "Discover" or "View all".
- Empty states say plainly what is missing.

| Where | Now | Proposed |
|---|---|---|
| Home h1 | Scholars today. Leaders for tomorrow. | Scholars' Association for Greater Excellence (with "Universidad de Dagupan" on the line below) |
| Home brand line | — | Scholars today. Leaders for tomorrow. (kept, moved under the h1) |
| Home actions | Discover SAGE · View examinations | View exam details or See exam schedules · About UDD-SAGE |
| Home sections | The latest at SAGE · A little preparation. A world of possibility. · Coming together · Different strengths. One SAGE community. | News and announcements · (merged into the hero tiles) · Upcoming activities · Officers and committees |
| Home sections added | — | Mission and vision · Officers and committees: "Meet the core officers and the four committees that bring SAGE together." · On this site |
| Section links | View all | All news · All activities |
| Card label | Read more | removed: the whole card is the link |
| Hero bottom strip | EXCELLENCE IN EVERY ENDEAVOR · UNIVERSIDAD DE DAGUPAN ↗ | removed |
| Seal caption | UDD-SAGE · Scholarship. Leadership. Service. | removed from the hero; the motto appears once, in the footer, if it is official |
| Top strip | UNIVERSIDAD DE DAGUPAN · Scholarship. Leadership. Service. | removed |
| Footer | EXPLORE · STAY CONNECTED · United in purpose. Growing in excellence. | Examinations · Updates · Organization; sign-off removed |
| Officers h1 | The people behind the purpose | Officers and committees |
| Members h1 and lede | The scholars of SAGE · Many talents. Shared aspirations. … | Member directory · Published profiles of current and past members. |
| About h1 and h2 | Rooted in scholarship. United in purpose · Excellence begins with community. | About UDD-SAGE · Background |
| Contact h1 and h2 | A conversation starts here · We're part of your community. | Contact UDD-SAGE · (removed) |
| Activities lede | Come together. Get involved. Make a difference. | Upcoming and past activities organized by UDD-SAGE. |
| Empty news | Our next story starts here | homepage: section hidden; News page: "No news published yet." |
| Empty examinations | pop-up "No schedule announced yet" | inline panel: "No examination schedule has been announced yet." |
| Page titles | a gold full stop added to every title | removed |

The Playwright test in `tests/e2e/public.spec.ts` looked for the "View examinations" link, then for "See exam schedules". Since the pen journey it checks the examination tile's link instead. The ring check went with the ring.

## 12. Images

- **Real images only.** Aspect ratios: card covers 3:2, article covers 16:9, portraits 1:1, gallery thumbnails 4:3.
- **No layout shift:** every image reserves its space with an aspect ratio so the page doesn't jump while photos load (cards already reserve 200 px). Images below the first screen load lazily.
- **Upload guidance:** the media library shows recommended sizes (covers at least 1600 x 1067, portraits at least 600 x 600) next to the existing alt-text requirement.
- **No filler art:** a card without a cover becomes a text-only card, replacing the "UDD / SAGE ✦" art.
- **Image component:** before choosing between `next/image` and plain `<img>` for `/api/media` URLs, read `node_modules/next/dist/docs/01-app/03-api-reference/02-components/image.md`. The media route issues short-lived signed links, which image optimisation may not suit.

## 13. Build order

Each phase ships on its own, and none of them changes routes, authentication, authorization or publishing.

1. **Foundations.** One token block (remove the duplicate `:root` values in `globals.css`), the type scale, motion tokens, the new reduced-motion rule, focus and tap sizes, and phone-first queries for new work. Remove the top strip and make the header sticky. Files: `src/app/globals.css`, `src/app/academic.css`, `src/components/header.tsx`.
2. **Navigation and footer.** Grouped full-screen menu, desktop order, footer columns. Files: `src/components/header.tsx`, `src/app/(public)/layout.tsx`.
3. **Homepage** (built 2026-12-08, ahead of phase 2, then rebuilt the same day as the pen journey). Pen hero scrubbed by the scroll, ink line with stars, announcement bar, glance tiles, section order and the rules for hiding empty sections. Files: `src/app/(public)/page.tsx`, `src/components/pen-journey.tsx`, `src/components/ink-mark.tsx`, `src/lib/data.ts`, `src/app/academic.css`, `src/app/globals.css`, `tests/e2e/home.spec.ts`, `tests/e2e/public.spec.ts`.
4. **Listings.** Segmented controls, phone filter sheet, chips, date-led rows, inline empty states (delete `src/components/schedule-notice.tsx`) and `loading.tsx` skeletons. Files: `src/app/(public)/[section]/page.tsx`, `src/components/ui.tsx`, one new filter-sheet component.
5. **Detail pages.** Key-facts panel, download rows, cancelled and archived notices, print styles. File: `src/app/(public)/[section]/[slug]/page.tsx`.
6. **People.** Officers and members layouts, avatars, vacant states, department and batch selects. Files: `src/app/(public)/officers/page.tsx`, `src/app/(public)/members/page.tsx`, `src/lib/data.ts`.
7. **About and Contact.**
8. **Admin on phones.** Module menu sheet, sticky save bar, media grid, sign-in spacing. Files: `src/app/admin/(workspace)/layout.tsx`, `src/components/admin/*`.
9. **Verify and record.**
   - **Widths:** 320, 390, 768, 1024 and 1440 px, plus a phone held sideways (844 x 390).
   - **Accessibility:** a keyboard pass, reduced motion, and contrast.
   - **Tests and devices:** e2e tests updated, and at least one real phone.
   - **Record:** update `DESIGN.md` from the shipped code with Impeccable's `document`.

## 14. Calls this plan makes (approved 2026-12-08)

1. Refine the current identity instead of designing a new one.
2. Move "Scholars today. Leaders for tomorrow." from the h1 to the brand line, and use the plain copy in section 11.
3. The seal's rings play once instead of looping.
4. Hide empty homepage sections instead of showing empty boxes.
5. Examinations and Activities open on "Upcoming" by default.
6. Reorder the navigation by task and group the phone menu.
7. No bottom tab bar on phones.
8. Remove the auto-opening "No schedule" pop-up.

Added by the homepage build (approved 2026-12-08):

9. "Universidad de Dagupan" sits below the h1 instead of above it as a kicker.
10. The seal's pen becomes a second signature mark: under the homepage brand line, drawn once per session, and used nowhere else.
11. The homepage adds Mission and vision and an "On this site" guide, and always shows the committees.
12. Focus rings on the navy hero are light gold.

## 15. Not in this plan

- New features, such as an exam calendar file, site-wide search, dark mode or notifications.
- Changes to the database, authentication or publishing rules.
- New fonts or colours beyond the status colours in section 5.4.
- Real content: photos, the introduction, mission, vision, officers and members all come from the dashboard.
