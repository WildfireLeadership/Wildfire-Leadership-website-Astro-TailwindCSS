---
name: world-class-ui
description: Design, build and review UI/UX to a world-class standard: hierarchy, typography, spacing, color, states, copy, motion and accessibility. Use for any screen, component, page, flow or design system work.
---

# World-Class UI

Simple is harder than complex (Jobs). Good design is as little design as possible (Dieter Rams). The goal is an interface so clear that nobody needs it explained.

Pair with the-algorithm: run it first to cut scope (fewer screens, fields, steps, options), then use this skill for the craft of what is left.

## Before designing

1. Write the job in one sentence: who is on this screen and what they are trying to get done.
2. Name the one primary action. Everything else on the screen is secondary to it.
3. Read the project's existing design system before writing UI: theme files, Tailwind config, tokens, shared components. Use what exists. Never invent a one-off color, size, radius or shadow.
4. If there is no system yet, set a minimal one first: a type scale, an 8pt spacing scale, neutrals, one accent, semantic colors, one radius, one icon set.
5. Follow platform conventions: Apple's Human Interface Guidelines on iOS, Material on Android, familiar web patterns on the web. Users already know them.

## The standard

**Hierarchy**
- One primary action per screen, visually dominant. Secondary actions are quieter; destructive ones are clearly marked.
- Build hierarchy with size, weight, contrast and space before reaching for borders, boxes or color.
- Keep the type scale small: about 3 to 4 sizes and 2 weights per view.

**Spacing and layout**
- Use an 8pt scale (4pt for tight spots). Be generous with whitespace.
- Group related things and separate unrelated things. Proximity does more than lines.
- Align everything to a grid. Check edges and baselines.

**Typography**
- One family, two at most. Body text 16px on web, 17pt on iOS.
- Line height 1.4 to 1.6 for body text. Line length 45 to 75 characters.
- Tabular figures for numbers in tables and dashboards.

**Color**
- Neutrals do most of the work. One accent for primary actions and brand. Semantic colors only for success, warning and error.
- Meet WCAG AA contrast: 4.5:1 for text, 3:1 for large text and UI elements. Never use color as the only signal.
- Support dark mode properly if the app has it. Don't just invert the colors.

**Every state, every time**
Design and build: empty, loading (skeletons over spinners), error, success, disabled, hover, focus, pressed, long content, and zero, one and many items. An unhandled state is a bug.

**Copy**
- Plain words, sentence case, no jargon.
- Buttons say what they do ("Save changes", not "Submit").
- Errors say what happened and what to do next.
- Real content in designs, never lorem ipsum.

**Interaction**
- Feedback in under 100ms. Optimistic UI where it's safe.
- Prefer undo over "Are you sure?" for reversible actions.
- Touch targets of at least 44pt. Forgiving inputs: accept formats, autofill, sensible defaults.
- Keyboard shortcuts and full keyboard paths on web.

**Motion**
Purposeful only: 150 to 250ms, ease-out, used to explain change. Respect reduced-motion settings.

**Accessibility**
Semantic elements, labels on every input, visible focus, a logical keyboard and screen-reader order, accessible names on icon buttons, Dynamic Type and font scaling on mobile.

**Speed is design**
Fast first paint, no layout shift, perceived speed (skeletons, instant transitions, prefetching).

## Delete pass for UI

- Remove fields you can infer, ask for later or default.
- Remove steps, options, settings, modals and tooltips that explain a confusing design (fix the design instead).
- Defaults over settings. Progressive disclosure for rare actions.
- No decorative chrome: borders around everything, cards inside cards, gradient washes, heavy shadows.

## Anti-patterns

Everything in cards. Everything centered. Too many sizes and weights. Low-contrast gray text. Placeholder used as a label. Emoji used as icons. Modals on top of modals. Infinite spinners. Confirmation dialogs for reversible actions. Walls of options on first use.

## Verify before calling it done

If a browser, simulator or preview is available, render the UI and look at it at mobile (375px), tablet (768px) and desktop (1280px+) widths, in light and dark mode if supported. Walk the standard above against what's actually on screen, not against the code. Fix what you find, then look again.

## Output

- When building: state the design intent in two or three lines (the job, the primary action, the tokens and components used), then build.
- When reviewing: lead with the three changes that would most improve the screen, then list the rest by severity (blocks the job, hurts clarity, polish), each with a concrete fix in exact values.
