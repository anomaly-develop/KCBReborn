# HujanNusantara Design System

## 0. Research Log (greenfield only)

- Embedded refs: shortlisted glass/utility tokens via `ui-ux-pro-max --design-system` (Hero-Centric + Glassmorphism, sky blue + sun amber) → picked Layer A `taste-skill.md` + Layer B search palette because brief is an operational public weather utility for laypeople, not a brand showcase.
- Lazyweb: skipped — local skill search already returned palette/type/pattern tokens.
- Imagen drafts: skipped — static utility app; hero uses CSS atmosphere + data-driven rain gauge, not photography.
- Skipped lanes: imagegen, lazyweb — network/tool budget; tokens sufficient for course-project scope.

## 1. Atmosphere & Identity

Reading this as: public utility tool for Indonesian students and general users, with a calm rain-window language, leaning toward restrained glass panels over sky-toned surfaces.

Feels like looking through a window after rain: soft sky wash, frosted panels that hold numbers clearly, amber only when risk rises. Signature: **the rain-gauge risk strip** — a vertical fill bar that fills with predicted mm and flips from sky → amber → red as thresholds cross. One memorable moment: the gauge filling while the big mm number counts up on predict.

## 2. Color

### Palette

| Role | Token | Light | Dark | Usage |
|------|-------|-------|------|-------|
| Surface/primary | `--surface-primary` | `#F0F9FF` | `#0B1220` | Page background |
| Surface/secondary | `--surface-secondary` | `#FFFFFF` | `#111A2E` | Cards, panels |
| Surface/elevated | `--surface-elevated` | `#FFFFFF` | `#162038` | Popovers, sticky nav |
| Text/primary | `--text-primary` | `#0F172A` | `#E2E8F0` | Headlines, body |
| Text/secondary | `--text-secondary` | `#475569` | `#94A3B8` | Captions, hints |
| Text/tertiary | `--text-tertiary` | `#64748B` | `#64748B` | Muted meta |
| Border/default | `--border-default` | `#E0F0F8` | `#1E2A44` | Dividers, outlines |
| Border/subtle | `--border-subtle` | `#EFF7FB` | `#151F33` | Soft separations |
| Accent/primary | `--accent-primary` | `#0284C7` | `#38BDF8` | Primary CTAs, links, focus |
| Accent/hover | `--accent-hover` | `#0369A1` | `#7DD3FC` | Hover state |
| Accent/secondary | `--accent-secondary` | `#0EA5E9` | `#38BDF8` | Secondary highlights |
| Status/success | `--status-success` | `#16A34A` | `#4ADE80` | Normal rainfall |
| Status/warning | `--status-warning` | `#D97706` | `#FBBF24` | Waspada rainfall |
| Status/error | `--status-error` | `#DC2626` | `#F87171` | Bahaya rainfall |
| Status/info | `--status-info` | `#0284C7` | `#38BDF8` | Info chips |
| Glass/highlight | `--glass-highlight` | `rgba(255,255,255,0.55)` | `rgba(148,163,184,0.12)` | Panel sheen |
| Glass/tint | `--glass-tint` | `rgba(255,255,255,0.72)` | `rgba(15,23,42,0.65)` | Frosted fill |

### Rules
- Accent marks primary actions and links only; never decorative washes.
- Amber/red reserved exclusively for risk thresholds (waspada/bahaya). Normal is success green.
- No colors outside this table. Extend here first.

## 3. Typography

### Scale

| Level | Size | Weight | Line Height | Tracking | Usage |
|-------|------|--------|-------------|----------|-------|
| Display | `clamp(2rem, 5vw, 3rem)` | 700 | 1.1 | -0.02em | Hero mm number, page title |
| H1 | 2.25rem | 700 | 1.2 | -0.015em | Section headers |
| H2 | 1.5rem | 600 | 1.3 | -0.01em | Subsection headers |
| H3 | 1.125rem | 600 | 1.4 | 0 | Card titles |
| Body/lg | 1.125rem | 400 | 1.6 | 0 | Lead paragraphs |
| Body | 1rem | 400 | 1.6 | 0 | Default text |
| Body/sm | 0.875rem | 400 | 1.5 | 0 | Secondary info |
| Caption | 0.75rem | 500 | 1.4 | 0.02em | Labels, metadata |
| Mono/num | 1rem–2.5rem | 500–600 | 1.2 | 0 | Metrics, mm values |

### Font Stack
- Primary: `"Plus Jakarta Sans", system-ui, -apple-system, sans-serif` (self-host via Google Fonts import in index.html with `display=swap`)
- Mono: `"JetBrains Mono", "SF Mono", ui-monospace, monospace` (metrics only)

### Rules
- Body never below 14px.
- Max 2 families. Numbers in metrics always mono.
- No serif. No emoji as icons.

## 4. Spacing & Layout

### Base Unit
All spacing derives from a base of **4px**.

| Token | Value | Usage |
|-------|-------|-------|
| `--space-1` | 4px | Tight: icon-to-label |
| `--space-2` | 8px | Compact: list items |
| `--space-3` | 12px | Form field padding |
| `--space-4` | 16px | Card padding |
| `--space-5` | 20px | Comfortable inner |
| `--space-6` | 24px | Card padding default |
| `--space-8` | 32px | Between card groups |
| `--space-10` | 40px | Sections within page |
| `--space-12` | 48px | Major section breaks |
| `--space-16` | 64px | Page vertical rhythm |

### Grid
- Max content width: `1120px`
- Breakpoints: sm 640, md 768, lg 1024, xl 1280
- Mobile: single column; prediction form stacks; tables become card lists below 768px

### Rules
- Radius scale: `--radius-sm 8px` inputs/chips, `--radius-md 12px` buttons, `--radius-lg 16px` cards. Documented rule only — no mixed ad-hoc radii.
- Glass recipe: `background: var(--glass-tint)` + `backdrop-filter: blur(14px)` + `1px solid rgba(255,255,255,0.35)` top highlight border (light) / `1px solid rgba(148,163,184,0.15)` (dark) + soft tinted shadow `0 8px 32px rgba(2,132,199,0.08)`. Solid fallback under `prefers-reduced-transparency: reduce`.

## 5. Components & States

| Primitive | States |
|-----------|--------|
| Button/primary | default, hover (`--accent-hover`), active (`translateY(1px)`), focus-visible ring, disabled |
| Button/ghost | default, hover wash, focus-visible |
| Input/select | default, hover border, focus ring accent, error (status/error border + message below) |
| Card/panel | default glass, elevated on hover (shadow only, no colored left-border state) |
| RiskBadge | normal (success), waspada (warning), bahaya (error) — tonal bg + text, not accent border |
| RainGauge | fill height = min(mm/100, 1); color by threshold |
| MetricTile | label + mono number + unit |
| Nav | active link uses weight + ink wash, not colored underline bar |
| Table | header caption, row divide, mobile → stacked cards |

### Signature interaction
RainGauge fill animates height `600ms cubic-bezier(0.16, 1, 0.3, 1)`; number eases with same duration. Disabled under `prefers-reduced-motion`.

## 6. Motion

- `MOTION_INTENSITY: 4` — page entry fades, gauge fill, button press. No scroll hijack.
- Animate only `transform` and `opacity`.
- All motion gated by `@media (prefers-reduced-motion: no-preference)`.

## 7. Content & Voice

- Bahasa Indonesia throughout.
- Plain language for awam: "curah hujan" explained once; thresholds labeled Normal / Waspada / Bahaya.
- Team names always visible on Tentang + footer.
- Metrics real from model export only — no invented numbers.

## 8. Accessibility

- Contrast AA 4.5:1 body, 3:1 large.
- Focus-visible always on interactive elements.
- Labels above inputs; errors below.
- Keyboard: full tab order; skip-link to main.
