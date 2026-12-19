---
name: "hemmaty-ux-ui"
description: >
  Design constitution and implementation skill for Hemmaty (هِمَّتِي), an Arabic-first
  RTL Islamic Worship & Daily Companion SPA. Enforces smart and slim cards,
  Single Source of Truth (SSOT) navigation, smooth reduced-motion transitions,
  semantic CSS surface/worship tokens, strict header guardrails, and resilient
  media handling. Apply this skill whenever building, restyling, or auditing any
  page, card, modal, or navigation surface in Hemmaty.
---

# Hemmaty UX/UI Design & Architecture Skill (`هِمَّتِي`)

Use the Home Dashboard as the visual baseline for every secondary tab, hub, and settings screen so the entire application feels cohesive, calm, spiritually warm, and effortless to scan with one thumb.

---

## 1. Identity, RTL & Arabic Numeric Discipline

- **Direction & Alignment**: Every page, modal, and card must enforce `dir="rtl"` and `text-right`.
- **Typography**:
  - Primary UI font: `"Cairo", "Inter", sans-serif` (already loaded in `src/index.css`).
  - Numeric/timer displays: use `tabular-nums` on every counter, percentage, clock, countdown, and Hijri/Gregorian date.
  - Display Arabic numerals via `toArabicNumbers(...)` from `src/utils/hijri.ts` for all user-facing counts, badges, and dates.
- **No Unsolicited AI/Telemetry Clutter**: Never add chatbots, "Ask AI" sidebars, mock system logs, fake latency indicators, or decorative pulsing dots on static labels.
- **Role-Aware Fiqh Copy**: When rendering Salah status options, respect `settings.gender` (`male` shows `"صليتها في الجامع"` / `"صليتها لوحدي"` / `"فاتتني"`, while `female` preserves appropriate options).

---

## 2. Semantic Design Tokens & Spiritual Color Palette

All surfaces and text must use the semantic tokens defined in `src/index.css` (`:root` for daylight warm alabaster `#faf7f0` and `.dark` for obsidian `#0b0f10` using `@variant dark (&:where(.dark, .dark *));`):

- **Surfaces & Borders**:
  - Canvas: `bg-surface-page` (`--surface-page`)
  - Primary Cards: `bg-surface-card` (`--surface-card`), `rounded-[var(--radius-card)]` (`20px`)
  - Nested Rows / Inputs / Icon Boxes: `bg-surface-raised` (`--surface-raised`), `rounded-[var(--radius-row)]` (`12px`)
  - Hairlines: `border-line` (`--line`)
- **Typography Tokens**:
  - Primary headings/labels: `text-text-primary`
  - Descriptions & live summaries: `text-text-secondary`
  - Quiet secondary metadata: `text-text-muted`
- **Spiritual Accent Spectrum (giving life without noise)**:
  - **Prayer / Salah / Mosque**: Emerald & Teal (`emerald-500`, `teal-500`, `--worship-prayer`)
  - **Sunnah / Fajr / Favorites / Quran**: Warm Gold & Amber (`amber-500`, `--gold`, `--worship-quran`)
  - **Night / Evening / Adhan / Qiyam**: Deep Navy & Indigo (`indigo-500`, `slate-900`)
  - **Purification / Rain / Location / Smart Tips**: Sky (`sky-500`, `--worship-adhkar`)
  - **Healing / Mercy / Qada**: Soft Rose (`rose-500`)
  - Always pair light/dark text contrast (e.g., `text-emerald-700 dark:text-emerald-300`) and subtle tinted card surfaces (`bg-gradient-to-br from-<color>-500/[0.07] via-surface-card to-surface-card border-<color>-500/25`).

---

## 3. Smart & Slim Card Architecture

Avoid tall, boxy, multi-paragraph cards that push primary actions off-screen. Every hub, tracker, and list card should follow **Smart & Slim** geometry:

1. **Compact Horizontal Rows**:
   - Prefer horizontal flex layouts (`flex items-center gap-2.5 p-2.5 sm:p-3`) over tall vertical hero banners inside lists/grids.
   - Icon badge size: `w-8 h-8` or `w-9 h-9` (`rounded-[var(--radius-row)] border shrink-0`).
   - Thumbnail artwork size: `w-12 h-12 sm:w-14 sm:h-14` for library rows, `w-16 h-16 sm:w-20 sm:h-16` for featured daily cards.
2. **Live Status Summaries ("Smart")**:
   - Never use static filler subtitles like *"اضغط هنا للدخول إلى الإعدادات"* when real live state exists.
   - Display concise active state inline inside each card (e.g., `"الهيئة المصرية · الجمهور"`, `"الحصري · تلقائي"`, `"٣ من ٤ قنوات مفعلة"`, `"١٢/٢٢ · ٥٥%"`).
3. **Zero-Pill Metadata Discipline**:
   - Do not stack multiple bordered pill badges inside card headers.
   - Render quiet metadata as clean inline text separated by `·` (`<span>{accentLabel}</span> · <span>{count}</span> · <span>{percent}%</span>`).
   - Reserve pill/badge styling strictly for functional states (`"موصى به الآن"`, active tab/filter buttons, or numeric completion counters).
4. **Time-Aware Priority & Collapsible Utilities**:
   - Sort dynamic daily lists so the card matching the user's active prayer/time window rises first with a `"موصى به الآن"` highlight.
   - Heavy top progress strips (like the 7-station Adhkar tracker) must stay slim and support persisted collapse/expand (`localStorage`).
5. **Instant 1-Tap Controls**:
   - Expose high-frequency toggles directly at the top of hubs (e.g., Fiqh Gender mode, Auto-Athan mute/unmute) without forcing extra navigation depth.

---

## 4. Smooth Motion Standard

All route, tab, hub/sub-page, and expandable card transitions must feel smooth, crisp, and lag-free:

- Wrap root `<App />` in `<MotionConfig reducedMotion="user">` (`motion/react`).
- Wrap tab switches and hub/sub-page switches in:
  ```tsx
  <AnimatePresence mode="wait" initial={false}>
    <motion.div
      key={viewKey}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
    >
      {content}
    </motion.div>
  </AnimatePresence>
  ```
- Keep transitions between **150ms–180ms** and animate only compositor properties (`opacity`, `transform` `x`/`y`). Never animate layout `height`/`width`.

---

## 5. Single Source of Truth (SSOT) & Anti-Duplication

- **One Canonical Editor Per Domain**: Multiple entry points (Dashboard shortcuts, contextual modals, or banners) may link to a setting or tracker, but **never build two competing UIs** that edit the same settings (e.g., do not re-create a Quick Theme Modal alongside `ThemeSettingsTab` or a duplicate Favorites tab when Favorites is already pinned #1 in the Adhkar library).
- **No Double Headers**: When a hub wrapper renders a navigation return bar above a sub-page, render a slim back strip (`"كل الإعدادات"` + group breadcrumb) and let the sub-page render its own icon + `<h2>` title.
- **No Redundant CTA Banners**: Do not place a standalone full-width launch banner inside a tab body for a sibling tab already visible in the segmented tab switcher directly above it.

---

## 6. Media, Assets & Header Guardrails

- **Strict `<img>` Safety (`AGENTS.md`)**:
  - Every `<img>` MUST include `object-cover`, `referrerPolicy="no-referrer"`, descriptive `alt`, and an `onError` state that renders a styled icon + gradient fallback container.
  - Every image container MUST include `shrink-0` and `overflow-hidden`.
  - Never delete, rename, or break canonical images in `/public/images/*` or `/src/assets/images/*`.
- **Header Contract (`src/components/layout/AppHeader.tsx`)**:
  - Keep `<AppHeader />` free of emojis, `indigo`/`purple`, 6-digit `#xxxxxx` hex literals, and `gradient` classes (verified by `headerAndBanners.test.ts`).
  - Place secondary status chips (like `<WeatherWidget />`) in the brand row so the city/location selector in row 2 always has unobstructed width and never truncates prematurely.
  - Preserve `>= 44px` invisible hit targets (`data-touch-target="true"`) on mobile header icons while keeping visual icon tiles compact (`w-8 h-8` / `w-9 h-9`).
- **Scroll Lock on Overlays**: Any drawer, FAB sheet, or fullscreen modal must lock background `<body>` scroll cleanly (`touch-action` / overflow lock) so touching around the sheet never scrolls the underlying page.

---

## 7. Pre-Ship Verification Checklist

Before concluding any UX/UI change on Hemmaty:

1. Verify zero duplicate controls, double headers, or pill clutter were introduced.
2. Verify all `<img>` tags have `object-cover` inside `shrink-0` frames with `onError` fallbacks.
3. Verify light and dark mode contrast on every new card, badge, and input.
4. Run `npm test && npm run test:tz`.
5. Co-execute `compile_applet` and `lint_applet`, then run `restart_dev_server`.
