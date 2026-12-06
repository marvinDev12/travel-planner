# Playful, tourism-feel UI redesign: design

Date: 2026-12-06. Status: draft for approval. Supersedes parts of [docs/design/design-direction.md](../../design/design-direction.md) (see Constraints).

## Intent and why

The app works but looks plain and unfinished. The owner's words: the home screen is static (no images, no motion), the dropdowns are the browser's native `<select>`, and the sign-in and sign-up screens are a small card in the middle of a white page. They also want it to feel like tourism, not only like a trustworthy money tool. References they named: Maxima Therapy (playful, animated), Perk (simple, modern, interactive components) and Airbnb (the search bar). The goal is a product that feels alive and production-ready for Filipino DIY travelers planning Bali and Thailand trips, while the numbers stay clear and trustworthy.

The approved interactive mockup is committed at `docs/design/mockups/playful-direction.html` (open it in a browser; the Home and Sign in tabs). It is a visual guide for mood, layout and motion, not a pixel spec: tokens, radii and shadows follow the Decided parts below and must meet the contrast rules.

## Goals

- A home screen with an animated scene (drifting clouds, a plane crossing, a slow sun, moving waves) and an Airbnb-style search bar: Where, When, Who, then an amber Estimate button. Each segment opens a custom popover.
- No native `<select>` anywhere. Destination and "flying from" use a styled, keyboard-accessible select.
- Auth screens (login, sign-up, forgot password, update password, sign-up success, error) become a split layout: an illustrated animated scene on one side, a card-less form on the other, with floating-label inputs and a pressable amber button.
- Restyled shared primitives (Input, Button, Label, select, popover, Checkbox, Badge) so every screen shares the new feel: larger radius, hover lift, press feedback, glow focus ring.
- The plan, budgets, saved budget and shared-budget screens get the same treatment: warmer surfaces, illustrated ticket header, hover and press feedback, tasteful entrance motion. The ticket metaphor and category colors stay.
- Real SVG illustrations and `lucide-react` icons, not emoji.

## Non-goals

- No change to the estimate engine, price data, URL parameters, validation, server actions, database or RLS.
- No new destinations, no photography, no dark mode, no copy rewrite beyond labels the new controls need.
- No animation library.

## Anti-goals (failure even if it technically works)

- Motion that hurts reading or accessibility: the new motion must stop under `prefers-reduced-motion`, and no motion may carry information.
- Prices or totals that become harder to scan than today. The playful layer decorates around the numbers; it does not compete with them.
- A form that no longer works without JavaScript, or that submits different parameters than today.
- Contrast or tap-target regressions: 4.5:1 text, 3:1 UI boundaries, 44 px targets (existing accessibility rules stay).

## Constraints

- Stack: Next.js 16 App Router with `cacheComponents: true`, React 19, Tailwind 3, shadcn/ui, `pnpm`. Read `node_modules/next/dist/docs/` before writing Next code (AGENTS.md).
- AGENTS.md rules: server components by default, `"use client"` only for state, effects or browser APIs and as small as possible; no `any`; shared code must not import from `features/` or `app/`; `pnpm lint`, `typecheck`, `deps`, `test`, `build` all pass; one milestone is one branch and one small PR, stacked.
- Dependencies need approval. Approved here: the Radix primitives needed for the select and popover (`@radix-ui/react-select`, `@radix-ui/react-popover`), consistent with the Radix packages already installed. Nothing else without asking.
- This reverses these principles in design-direction.md: "no decoration without information", "calm money tool, not a travel brochure", and "the only motion is the 150 ms chevron". It also relaxes "avoid gradients" for illustration scenes and hero backgrounds. The doc must be updated in the same work. Unchanged: tokens, fonts (Bricolage Grotesque and Figtree), light-only, ₱ formatting, tabular numbers, category colors, accessibility rules apart from the motion rule above.
- The estimate form keeps working as a plain GET to `/plan` with the same parameter names (`dest`, `from`, `start`, `end`, `n`). Radix Select writes a hidden native select inside a form; popover values must also land in real named form fields.

## Approaches considered

1. **Home and auth only.** Smallest, but the plan screen would look like a different app. Rejected by the owner in favor of everything.
2. **Shared kit plus home and auth.** Middle path. Rejected by the owner in favor of everything.
3. **Everything (chosen).** Home, auth, plan, budgets, saved and shared screens, plus the shared primitives. Larger, so it ships as stacked milestones.

Dropdown implementation: (A) Radix Select and Popover through shadcn, chosen: accessible and keyboard-friendly, small dependency footprint in line with existing Radix use. (B) Hand-built popovers: no dependency, but re-implements focus management, Escape and screen-reader support. Rejected.

Motion: CSS keyframes and transitions only, gated by `prefers-reduced-motion`. My call: the mockup needed nothing more, and a library adds weight and a dependency.

Imagery: drawn SVG scenes plus `lucide-react` icons. My call: no photo licensing or hosting, and photos can replace scenes later without layout change.

## Decided parts

- Visual language: the mockup. Cream-to-sky hero, coral accent used sparingly for emphasis words, amber for the one primary action, tide teal for the ticket and navigation, pill-shaped segments and buttons, 3D "press" shadow on the primary button, hover lift and tilt on cards.
- Home: hero scene plus search bar, then destination cards, a short "how it works" row. Destination cards link into the form with that destination preselected.
- Auth: split layout, scene left (hidden or shortened on mobile), form right, no Card component. Floating labels, glow focus, inline error text, Google button is **not** included (not in scope; the mockup showed it only as a visual).
- Plan and budgets: restyle only. Same structure, same data, same links.

- **Validation is unchanged.** The server already requires `end > start`, `n` an integer from 1 to 20, a known destination and one of four airports (`features/estimator/params.ts`). The new controls reuse exactly that: the return date field has `min` set to the day after departure, chips only compute `end = start + N nights`, and the Who stepper is one number `n` clamped 1 to 20 (a real `<input type="number" name="n">` underneath). No past-date or maximum-length rules are added. Server validation stays the authority.
- **Who is a single traveler count.** No adults or children split.
- **Contrast wins over the mockup colors.** Any mockup color that fails 4.5:1 (text) or 3:1 (UI) is darkened. Coral is used for text only at display sizes (large bold text needs 3:1) or in a darker shade; amber stays a button fill with ink text.
- **Docs first.** The first milestone updates `design-direction.md` (reversed principles, new motion rule, `--coral` token), so no PR contradicts the repo's own design doc.
- **Done means:** the five commands pass, screenshots at 390 px and 1280 px for each changed screen are in the PR, contrast of new color pairs is checked with a script or tool and listed in the PR, and reduced-motion behavior is checked. Each PR waits for the owner to review the screenshots; PRs are not merged by the agent.
- **`cacheComponents`:** the builder checks the Next docs in the first milestone. Date-dependent defaults (for example today's date) must be computed so they do not break caching; if they cannot be, the chips only set the return date from the chosen departure and nothing defaults to today.

## Left to the builder

- Milestone breakdown and order (suggested: foundation and primitives, home, auth, plan, budgets and shared screens, docs update). Each must be a small stacked PR with screenshots at 390 px and 1280 px.
- The exact SVG art, easing, durations and component names.
- How popovers feed the GET form (hidden inputs versus controlled fields), as long as no-JS submission still works.
- Tests: add unit or component tests for any new logic (for example date-from-nights math); visual changes are verified by screenshots.

## My calls (please check)

- **When segment keeps real dates.** The mockup's "trip length" chips are not enough: the engine and URL need `start` and `end`. The When popover will hold two styled date fields (departure and return) plus quick chips that set the return date from the departure (for example "1 week"). No date-picker library.
- Radix Select and Popover as the only new dependencies; no animation library.
- No Google sign-in button.
- Illustration style: flat vector scenes in the existing token colors plus sun amber and a coral accent. A new `--coral` token is added.
- Motion intensity: ambient hero and auth motion, hover and press feedback on interactive elements, short entrance fades on the plan screen. Nothing loops on the plan, budgets, or shared screens.
