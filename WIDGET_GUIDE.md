# Hemmaty Widget Guide (دليل ويدجيتات هِمَّتي)

> **Note:** `/REFERENCE.md` is strictly protected and must never be modified. This file documents the upgraded widget family, design system, image rules, and interaction guidelines.

## 1. The 7 Home-Screen Widgets & Natural Grid Sizes

| # | Widget Name (Arabic) | Android Provider | Grid Size | Key Features |
|---|---|---|---|---|
| 1 | **الويدجت الرئيسية — تصميم أ** | `SalahWidgetProvider` | **4×3** | Default tall mosque sanctuary view (`LOOK_A`). Includes sky header (clock, refresh, settings, Hijri date + occasion gold dot, city), centered countdown pill, glowing emerald progress seam, connected 6-prayer timeline, and bottom action row (mark prayed, tasbeeh, reset). Supports **With Photo / No Photo**, **Day / Night**, **Occasion Photo Picker**, and optional Classic table layout. |
| 2 | **المسجد العريض — تصميم ب** | `PrayerHubPremiumWidgetProvider` | **4×2** | Standalone wide scenic mosque widget (`LOOK_B`) with its own ideal wide aspect ratio so the dome & minarets are never cropped. Supports **With Photo / No Photo**, **Day / Night**, and **Occasion Photo Picker**. |
| 3 | **الشريط الموجز** | `StripWidgetProvider` | **4×1** | Slim single-row countdown bar with emerald/mint Day/Night palette, glowing progress seam, mark prayed button, optional khushu toggle, and refresh button. |
| 4 | **شريط الصلاة المتدرّج بالكامل** | `NextPrayerProgressWidgetProvider` | **4×1** | Full-surface RTL color-progress bar transitioning smoothly across 7 prayer/night periods (including Islamic midnight split) with a glowing circular crest dot at the transition edge and WCAG ≥ 4.5:1 contrast. |
| 5 | **ساعة القوس المدمجة** | `CompactCountdownWidgetProvider` | **2×2** | Compact pocket card in emerald/mint Day/Night palette with countdown, progress seam, prayer status button, and intentional tap targets. |
| 6 | **الذكر والسبحة** | `DhikrWidgetProvider` | **4×2** | Serene emerald/mint Day/Night card with soft tonal backdrop, live dhikr quote (tap to cycle), next prayer line, prominent counter with milestone highlight (33 / 100), and action buttons. |
| 7 | **المناسبات القادمة ورمضان (مطرز)** | `RamadanCountdownWidgetProvider` | **2×2 / 3×3** | Woven stitched textile patch with double running-stitch border and hanging celestial ornaments. Default mode **`events`** highlights upcoming fasting & occasions (Monday/Thursday fasting, White Days 13–15, Friday, Tasu'a, Ashura, Arafah, Eid al-Fitr/Adha, and Ramadan) while keeping days left until Ramadan in the secondary line. Quick top-left icon toggles between **`events`** ↔ **`ramadan`** (Ramadan-only countdown). |

## 2. Shared Emerald/Mint Day & Night Palette

Mirrored 1:1 between Android (`SalahWidgetLookRenderer.paletteFor(isDark)`) and React (`src/components/widgets/hemmatyLookPalette.ts`):

### Night Mode (`#052024` Deep Emerald-Teal)
- `panel`: `#052024`
- `accentFill`: `#18C794`
- `accentGlow`: `#7AF2C9`
- `accentText`: `#2AE3AA`
- `primaryText`: `#FFFFFF`
- `secondaryText`: `#B8D2D0`
- `goldText`: `#F0C674`
- `divider`: `#234B50`
- `track`: `#163A3F`

### Day Mode (`#EFF6F3` Soft Mist-Mint)
- `panel`: `#EFF6F3`
- `accentFill`: `#0B6E5C`
- `accentGlow`: `#28B591`
- `accentText`: `#0B6E5C`
- `primaryText`: `#0B2C29`
- `secondaryText`: `#355854`
- `goldText`: `#B45309`
- `divider`: `#C5DBD3`
- `track`: `#D0E3DC`

> **Contrast Rule:** `NextPrayerProgressWidgetRenderer` and `src/components/widgets/nextPrayerProgressLogic.ts` maintain contrast ≥ 4.5:1 on both elapsed and remaining halves across all 7 periods (Day & Night) and ≥ 1.5:1 separation between halves.

## 3. Occasion Scenes & Auto-Selection Rules

Supported in both Look A (4×3) and Standalone Wide Look B (4×2), with a manual override or automatic seasonal selection:

| Scene ID | Label | Android Drawable (`drawable-nodpi/`) | Web Source | Auto-Selection Trigger |
|---|---|---|---|---|
| `default` | البحيرة | `widget_look_mosque_scene.jpg` | `src/assets/images/widget_mosque_scene_*.jpg` | Everyday default (`focusBiasX = 0.92f`) |
| `friday` | الجمعة | `widget_backdrop_friday.jpg` | `/images/friday_mosque.jpg` | Fridays |
| `ramadan` | رمضان | `widget_scene_ramadan.jpg` | `src/assets/images/widget_ramadan_night_*.jpg` | Month of Ramadan (Hijri month 9) |
| `eid` | العيد | `widget_scene_eid.jpg` | `/images/mosque_banner.jpg` | Eid al-Fitr (1–3 Shawwal) & Eid al-Adha (10–13 Dhu al-Hijjah) |
| `courtyard` | الرواق | `widget_scene_courtyard.jpg` | `src/assets/images/widget_courtyard_warm_*.jpg` | Manual choice |
| `night_mosque` | ليلي | `widget_backdrop_hero.jpg` | `/images/mosque_dark.jpg` | Manual choice |
| `day_mosque` | نهاري | `widget_backdrop_light.jpg` | `/images/mosque_light.jpg` | Manual choice |

## 4. Strict Image & Layout Protection Rules

1. **Dynamic Aspect-Matched Hero Framing (Anti-Crop):** Android computes hero bitmap height dynamically from `AppWidgetOptions` (`targetW = 384`, `targetH` matched to widget aspect clamped `140..250`) and applies per-scene `focusBiasX` / `focusBiasY` so domes and minarets remain framed cleanly without right-edge slicing.
2. **No Distortion / No Compression:** Every React `<img>` must use `object-cover`, have `shrink-0` on its container, include `referrerPolicy="no-referrer"`, and provide a graceful gradient fallback on `onError`.
3. **Canonical Asset Persistence:** Never rename, delete, or overwrite original assets in `public/images/` or `src/assets/images/`.
4. **No-Photo Mode Parity:** Turning off the photo renders a calm emerald/mint tonal gradient in the **exact same box height and proportions** — zero layout shift.
5. **Pre-API 31 RemoteViews Safety:** All Android widget layouts (`layout/` and `layout-v31/`) must use only pre-API 31 `@RemoteView` classes (no `<View>`, no `<Space>`).

## 5. Intentional Tap-Zone Rules (No Accidental App Launches)

Blanket root-container click handlers (`widget_root`, `dhikr_widget_root`, `compact_widget_root`, `strip_widget_root`) are **removed** so touching empty space or near buttons never jumps into the app accidentally:

- **Action Buttons:** Wrapped in generous transparent hitboxes (`36dp–40dp` for settings/refresh/mode toggle) so taps always hit the button cleanly.
- **Open App Targets:** Bound **only** to deliberate focal labels — e.g. the countdown pill, next prayer title, clock, `compact_hero_box`, `strip_info_box`, or `dhikr_widget_next_prayer`.
- **In-Place Widget Actions:** Marking prayers, incrementing/resetting tasbeeh, cycling dhikr, refreshing times, and toggling `events` ↔ `ramadan` mode all run directly on the home screen without opening the app.
