# 07 — UI/UX Design System

Direction: **"Quiet signal."** Editorial restraint; dark cinematic hero; light, highly readable content. One accent used sparingly. No neon, no random glows, no glassmorphism except one purposeful use (nav over 3D).

## Color tokens (verify contrast in build; ratios are estimates)
| Token | HEX | Use |
|---|---|---|
| ink-950 | #0A0A0B | Dark section bg |
| ink-900 | #121214 | Dark surfaces |
| ink-800 | #1C1C20 | Dark cards |
| ink-600 | #3A3A41 | Dark borders |
| silver-400 | #A1A1AA | Secondary text on dark (≥4.5:1 on ink-950) |
| silver-200 | #D4D4D8 | Dividers light, text on dark |
| paper-50 | #FAFAF8 | Light bg |
| paper-100 | #F2F1EC | Light surface |
| white | #FFFFFF | Cards |
| text-900 | #141416 | Body on light |
| text-600 | #55555C | Secondary on light |
| signal-500 | #3F5EFB | Primary accent (buttons, links on light) |
| signal-300 | #8FA3FF | Accent on dark |
| ember-500 | #E4572E | Secondary accent: highlights, 3D "opportunity" nodes only |
| success | #1F9D6B · warning #C98A12 · error #D13B3B |
Note: the existing site's only confirmed color is #0f172a (theme-color); the old palette is otherwise unknown, so there is no continuity constraint **[OPEN: brand colours/logo guidelines]**.

## Typography (self-hosted, `font-display: swap`)
- Display: **Instrument Serif** (headlines, 3D-section titles)
- UI/body: **Inter** (variable)
- Labels/data: **JetBrains Mono** (eyebrows, counters)
Scale (rem, fluid clamp on ≥768): 12 / 14 / 16 (body) / 18 / 20 / 24 / 32 / 44 / 64 / 88. Line-height 1.5 body, 1.05–1.15 display. Max line length 68ch. **Fallback stacks required.**

## Spacing, grid, containers
4 px base: 4, 8, 12, 16, 24, 32, 48, 64, 96, 128. 12-col grid ≥1024 (gutter 24), 8-col tablet, 4-col mobile (gutter 16, margin 20). Containers: 1200 content, 1440 max, 720 prose.
Breakpoints: 360, 390 (min test), 768, 1024, 1280, 1440.

## Surfaces, borders, shadows
Radius: 4 (inputs), 8 (cards), 999 (pills). Borders 1px ink-600 / silver-200. Shadows (light only): sm `0 1px 2px rgba(20,20,22,.06)`, md `0 8px 24px rgba(20,20,22,.08)`. Dark surfaces use borders, not shadows.

## Components
- **Buttons:** primary (signal-500, white text), secondary (outline), ghost; heights 40/48; focus ring 2px signal-300 + 2px offset; disabled never used for unbuilt features. Magnetic effect only on primary hero CTA, disabled under reduced motion/touch.
- **Navigation:** sticky 64px; transparent over hero → solid after 40px scroll; mobile full-screen sheet with focus trap; "Skip to content".
- **Cards:** event, program, opportunity, person. Hover: 2° tilt via CSS transform (≤6px depth), none on touch.
- **Forms:** visible labels, helper text, inline errors (`aria-describedby`), 48px inputs, autocomplete attributes.
- **Modals:** dialog element, focus trap, Esc closes; used only for confirmations. (Audit shows ten modals; Nexus replaces most with routes.)
- **Tooltips:** only for icon-only buttons; also have aria-label.
- **Icons:** Lucide, 1.5 stroke.
- **Loading:** skeletons matching layout; 3D shows poster image then crossfades.
- **Empty:** icon + one sentence + one action. **Error:** message + retry + support link.
Dark/light: sections alternate via `data-theme="dark|light"` tokens.

## Responsive behaviour
Desktop: split layouts, orbital nav, full 3D. Tablet: single column hero text over scene. Mobile: static poster or low-poly scene, stacked cards, bottom-sticky primary CTA on event pages.
