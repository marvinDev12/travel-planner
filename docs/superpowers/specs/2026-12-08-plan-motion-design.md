# Plan page motion and loading handoff

**Why:** tier switches jump, and "Loading budget..." appears after the loading screen.

## Goals
- The tier highlight slides to the tapped pill at once. No slide under reduced motion.
- Each of the 4 loading messages stays 1.5 s; the screen lasts at least 6 s.
- The loading screen stays up until the budget is rendered. Escape and Back cancel it.
- No "Loading budget..." text anywhere. A reload or shared /plan link shows background and header until the budget appears, with no forced wait.

## Non-goals
Animating amounts, changing message copy, new dependencies.

## Approaches
- **Shared overlay (picked):** the loading screen moves above both pages, and the plan page reports when it has rendered.
- **Fetch the budget in advance:** does not guarantee it is ready when the screen closes.
