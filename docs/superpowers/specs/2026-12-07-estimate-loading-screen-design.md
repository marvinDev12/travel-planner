# Estimate loading screen

## Intent
After a user presses **Estimate** on the home page, show that the budget is being calculated, with a message that changes from time to time.

## Goals
- Full-screen loading state with the flying 3D plane on the sky background.
- Messages change every 800 ms: "Checking exchange rates…", "Pricing your stay…", "Adding food and transport…", "Totalling in pesos…".
- Stays up for at least 2.5 s. This is a deliberate delay: the calculation itself is nearly instant.

## Non-goals
- No loading screen when changing a tier or price on `/plan`.
- No change to the estimate engine, query parameters or `/plan` validation.

## Anti-goals
- Breaking the form without JavaScript.
- Screen readers announcing every message change.
- A user stuck on the loading screen after pressing Back.

## Constraints
- No new dependency. Reuse the existing scene art and animations.
- Reduced motion: the plane stays still, the text still changes.
- Screen readers hear "Calculating your budget" once.

## Approaches
1. **Client overlay with a 2.5 s minimum, then navigate (chosen).** Messages are readable. Costs a deliberate delay.
2. **Suspense fallback on `/plan`.** No delay, but usually flashes and rarely shows a second message.

The user approved approach 1 on 2026-12-07.

## Left to the builder
Component names, layout details and the navigation mechanism.
