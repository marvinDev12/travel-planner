# Design direction: Biyahe

Status: approved direction (concept B), implemented in milestones M1 to M9 (see the implementation plan), then restyled with the playful tourism look (see "As built: playful redesign" below). The prototype was temporary and is not in the repository.

## Product and audience

A mobile-first cost estimator for Filipino DIY travelers going abroad. The first destinations are Bali and Thailand. The person is usually on a phone, often with a friend or partner, comparing options before booking. The tone is a trustworthy money tool with a playful tourism look: warm, bright and a little cheeky, but the numbers stay calm and clear. Visual reference: `docs/design/mockups/playful-direction.html`; spec: `docs/superpowers/specs/2026-12-06-playful-ui-redesign-design.md`. Copy is English only. Light mode only; there is no theme toggle.

## Design principles

1. **Lead with the answer.** The estimated total and its range come first. The breakdown follows.
2. **Show where the money goes.** One composition bar answers "what is eating my budget" at a glance.
3. **Make the range honest.** State what the range means in words: "₱X if everything is local, ₱Y if everything is popular".
4. **Warn rarely.** A price that has not been checked gets one clear notice. It is never repeated as a badge on every row.
5. **Decisions stay one tap away.** Tier choice and actual-price entry live inside each line, with the price of every tier visible where the choice is made.
6. **Plain words.** Sentence case, active verbs, peso amounts always with the ₱ sign and thousands separators.
7. **Decoration is allowed, never at the cost of the numbers.** Scenes (sun, clouds, plane, waves) and coral accents add personality. Color still encodes categories, the dashed line still encodes the ticket metaphor, and decoration never sits behind text that carries meaning.

## Visual identity

Concept: the trip as a boarding pass. A deep teal ticket carries the route and the total, a composition bar shows the split, and warm amber is reserved for the one action that matters.

Avoid: glass blur, all-caps eyebrows, numbered markers, shadow stacks, identical rounded cards for everything. Gradients are allowed for sky and sea scenes only.

## Color tokens

Light only. Hex values are the source of truth. The HSL column is for `app/globals.css` (shadcn variables are space-separated HSL).

| Token | Hex | HSL | Use |
|---|---|---|---|
| tide | `#0E4F5C` | `190 74% 21%` | Ticket, selected tier, primary buttons, stay category |
| foam | `#E9F3F2` | `174 29% 93%` | Page background, segmented-control track |
| ink | `#0A2A33` | `193 67% 12%` | Body text, focus outline, text on amber |
| sun | `#FFB000` | `41 100% 50%` | Primary call to action, activities category |
| reef | `#2FA38F` | `170 55% 41%` | Food category |
| lagoon | `#5BB5D6` | `196 60% 60%` | Transport category |
| dusk | `#6B5BD6` | `248 60% 60%` | Flight category |
| mist | `#9DB7B4` | `173 15% 67%` | Fees category |
| coral | `#C81E00` | `9 100% 39%` | Accent text and highlights (`--coral`). 4.5:1 or better on cream `#FFF8EC` and white. The mockup's `#FF6F59` fails as text, so use it only for non-text shapes. |
| white | `#FFFFFF` | `0 0% 100%` | Cards and sheets |
| notice-bg / notice-text | `#FFF1CC` / `#6B4300` | `44 100% 90%` / `38 100% 21%` | The unverified-price notice |

Mapping to the shadcn variables (implemented in `app/globals.css`): `--background` foam, `--foreground` ink, `--card` white, `--primary` tide, `--primary-foreground` white, `--secondary` and `--muted` foam, `--muted-foreground` ink at about 75% (`193 20% 32%`), `--accent` a light tide tint (`174 29% 87%`) used for hover states, `--ring` ink, `--border` tide at about 15% flattened to a solid (`190 20% 88%`), `--input` a darker tide tint (`190 19% 50%`, 3.5:1 on white, 3.1:1 on foam) so field edges meet 3:1, `--destructive` `0 72% 45%` (4.8:1 with white). Sun is not mapped to `--accent`, because that would turn every hover amber; it is applied explicitly to the primary call to action. Category colors reuse `--chart-1` to `--chart-5` (stay, food, transport, activities, flight); fees use mist directly.

Rules:
- Text on tide is white. Text on sun is ink. Never place text on lagoon, reef or mist.
- Body text uses ink at full strength; secondary text may use ink at 75% opacity and no lower.
- Categories are never distinguished by color alone: the legend always carries the name and the percentage.

## Typography

Both families load through `next/font/google` as variable fonts, so there are no new packages.

- **Bricolage Grotesque** for display: the wordmark, page headings, the total, and the route codes. Bold.
- **Figtree** for everything else.
- Amounts use `tabular-nums` everywhere so columns align.

Scale (mobile / desktop): page heading 36 / 60 px, total 48 px, section heading 20 px, line label 16 px semibold, body and notes 14 to 16 px, never below 14 px for content that carries meaning. Line height 1.05 for display, 1.5 to 1.6 for body. Use `text-wrap: balance` on headings.

## Motion

Tailwind utilities (in `tailwind.config.ts`): `animate-drift` (clouds, 40 s), `animate-fly` (auth plane, 18 s), `animate-sun` (sun rotation, 40 s), `animate-wave` (waves, 14 s), `animate-bob` (3 s), `animate-rise` (one-shot entrance fade, 0.5 s). The 150 ms chevron rotation stays. Motion is decorative only and must be disabled under `prefers-reduced-motion`.

## Spacing, shape and layout

- Base unit 4 px. Page padding 20 px on mobile. Gaps between stacked blocks 16 px.
- Radius: 24 px for the ticket and large panels, 12 px for inputs and buttons, full for segmented controls and notices.
- Mobile content width max 448 px, centered. Desktop max 1024 px.
- Borders are 1 px tide at 10 to 15% opacity. Shadows are allowed on the home search card, the cta button (3D lip), hovered cards and the line list (`shadow-sm`). The sticky bar has a top border and no shadow.
- Dashed divider: 2 px, used only inside the ticket to split route from details.

## Screens

**Home.** Hero scene with wordmark, a centered heading ("pesos" in coral), one supporting sentence and a search pill (Where, Flying from, When, Who, then the Estimate button) that stacks on mobile. Destination cards and a how-it-works strip sit below. The Estimate button is the only amber element.

**Plan.**
1. "Edit trip" link.
2. Ticket: route (origin code, plane icon, destination), destination name, dates, nights and travelers, dashed divider, estimated total, range sentence.
3. Line list, with the unverified notice above it when any shown price is unverified.
4. Composition bar and legend ("Where the money goes"). On mobile it sits below the list; on desktop it sits under the ticket in a sticky left column.
5. Save form.
6. Mobile only: a fixed bottom bar with the estimated total, the range and a "Save budget" action.

## Component patterns

- **Ticket.** Tide panel, 24 px radius, white text, plane icon in sun.
- **Composition bar.** 16 px tall, 2 px gaps, a text label for the whole bar (`role="img"`), and a two-column legend with swatch, name and percentage. Labels wrap and are never truncated.
- **Category line (accordion).** A full-width button row: swatch, label, current level or "Your price", amount, chevron. It is at least 64 px tall. One category is open at a time. Open panel: segmented control, one-sentence note for the selected level, actual-price entry.
- **Segmented control.** Three options in a foam pill. Each option shows the level name and its price for the whole line, so the cost of every choice is visible before choosing. Selected is tide with white text. Minimum height 56 px.
- **Flight row.** Static (no levels): label, note, typical range, amount.
- **Fees and extras.** One accordion row with the subtotal. Optional fees have a checkbox labelled "Include <fee>"; excluded fees are struck through and dimmed.
- **Notice.** Full-pill, notice-bg with notice-text, 14 px semibold. One sentence saying what to do: "Price not checked yet. Confirm before booking."
- **Buttons.** Primary: sun with ink text, 3D lip shadow, pill-shaped in the search (56 px tall); other buttons 48 px tall, 12 px radius. Secondary: tide with white text. Links are underlined.
- **Inputs and selects.** Floating-label fields are 60 px tall with an 18 px radius; search segments are 56 px tall pills. White, 1 px border.

## Responsive behavior

- 390 px is the design baseline; nothing may scroll horizontally from 320 px up.
- Below 1024 px: single column, sticky bottom bar, composition below the list.
- From 1024 px: two columns (380 px fixed left, flexible right), left column sticky, the bottom bar is hidden and Save budget sits under the list.
- Date inputs and number fields use `min-w-0` so they never overflow their grid cell.

## Accessibility requirements

- Contrast: 4.5:1 for text, 3:1 for UI boundaries. All token pairings above pass; re-check any new pairing.
- Every interactive target is at least 44 by 44 px, with 8 px between targets.
- Visible focus on everything: fields show a 1 px tide border plus glow; buttons, cards and the search segments show a 2 px ink ring. Never remove it.
- Accordion rows expose `aria-expanded` (or use native `<details>`). Level choice is a real radio group or a set of links with `aria-current`; either way it has an accessible name that includes the category.
- Information is never carried by color alone (legend text, "Selected", struck-through fees).
- Respect `prefers-reduced-motion`: `app/globals.css` sets `animation: none !important` on every `[class*="animate-"]` element, so scene animation stops, and a second rule there removes hover and active transitions and transforms.
- Form fields keep visible labels; the actual-price field has an accessible label naming the line.
- Layout survives 200% zoom and long peso amounts.
- Sticky bar accounts for the iOS safe area.

## As built (differences from the plan above)

- **Accordions** are native `<details name="lines">`, so only one row is open at a time and no client JS is needed. The open row is kept across reloads with an `open=<id>` query parameter (`stay`, `food`, `transport`, `activities`, `fees`); the default is `stay`.
- **Level selector** is a set of links with `aria-current` (each tier is its own URL), not radio inputs. Each option shows the line's price at that tier.
- **Optional fees** use "Remove" and "Add back" links instead of checkboxes, to keep the page free of client JS.
- **Unverified prices:** one notice above the list and a small "Price not checked yet." line inside an opened row.
- **Saved and shared screens** show a ticket with the budget name, nights and total (a snapshot stores no route or dates), the line list and the composition bar.
- **Date fields** stack to one column below 360 px so the format is not clipped.
- **Tokens** added beyond the table: `--sun` (amber call to action), `--mist` (fees), `--notice` and `--notice-foreground` (unverified notice). Category colors use `--chart-1` to `--chart-5`.

## As built: playful redesign

Spec: `docs/superpowers/specs/2026-12-06-playful-ui-redesign-design.md`. Seven stacked tasks: tokens and motion utilities, primitives (Select, Popover, FloatingField, cta Button), home (search bar, hero scene, destination cards), auth split screens, plan screen, budgets/saved/shared screens, final sweep.

**What was built**
- Home: sky-to-cream hero with sun, clouds, plane and waves, a pill search bar (where, flying from, when, who) and destination cards with scene art. Estimate shows a full-screen calculating screen (bobbing plane, changing messages) for at least 6 s.
- Scene art: the plane and sun are Microsoft Fluent Emoji 3D PNGs (MIT, `components/scenes/fluent-emoji-LICENSE`); on the landing page the plane is the animated Fluent Emoji (microsoft/fluentui-emoji-animated, MIT, resized to a 128px WebP) flying a dashed S route with one loop and direction arrows (SVG `animateMotion`, 18 s), with the still PNG under reduced motion; clouds and waves are inline SVG.
- Auth: split screen with a sunset scene (title lifted over the scene strip on mobile) and floating-label fields.
- Plan, budgets, saved and shared screens: shared page wash, entrance animation (`animate-rise`), restyled ticket, lines and bottom bar.
- Scene art (hero, auth, destination cards, ticket) uses fixed hex colors on purpose. It is decorative, carries no text, and is not themed.

**Deviations from the spec**
- The When popover uses native date inputs, not a custom calendar.
- A `<noscript>` basic form (`trip-form-basic.tsx`) keeps the home form working without JavaScript. It is the only native `<select>` in the app.
- Clicking a destination card also syncs the search bar's destination (client state), in addition to the `?dest=` link.
- The sky-to-cream wash is extracted to `components/page-wash.tsx` and reused by home and inner screens.
- The ticket strip on plan screens is static (no scene animation).
- The signed-in email is hidden below the `sm` breakpoint in the header.
- `components/deploy-button.tsx` (starter code) was deleted.

**Contrast, measured with `lib/contrast.ts`**

| Pairing | Ratio | Result |
|---|---|---|
| "pesos" `#C81E00` on hero wash, lightest sampled `#faf7ed` (1280) | 5.38 | pass |
| "pesos" `#C81E00` on darkest sampled `#e7f3f0` (390) | 5.07 | pass |
| "pesos" `#C81E00` on wash top `#c4ecf4` (worst case) | 4.57 | pass |
| old coral `#E02200` on same samples (replaced by `#C81E00`) | 4.20 to 4.45 | below 4.5, hence the darker shade |
| Focus border tide `#0E505D` on white / foam / cream | 9.04 / 7.99 / 8.56 | pass |
| Unfocused border `--input` `#679098` on white / foam / cream / sand | 3.49 / 3.08 / 3.12 / 3.2 | pass (was 2.92 on foam at 52% lightness) |
| `--input` on sky `#c4ecf4` | 2.77 | no field sits directly on sky; fields are white or on foam, cream or sand |
| Ink `#0A2A33` focus outline on white | 15.09 | pass |
| White auth title, lightest pixel behind each line, all six auth pages at 320, 390 and 1280 (title strip on mobile, tagline panel on desktop) | 8.05 to 9.04 (`#35555d` to `#0e505d`) | pass; a teal scrim (`from-primary` fading up over the sunset) sits under the mobile title |

Focus on Input, Select trigger and FloatingField is a border change to tide plus a 15% glow; the border change alone meets 3:1 on every surface above.

**Known limitations**
- Clicking the same destination card again after the destination was changed by hand does not reselect it.
- Reduced motion: every `animate-*` element is set to `animation: none` (checked on home: 6 of 6 stop).
