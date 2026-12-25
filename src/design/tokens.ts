/**
 * Hemmaty Unified Design Tokens (Synced 1:1 with src/index.css :root and .dark)
 */

const lightPalette = {
  surfacePage: '#faf7f0',
  surfaceCard: '#ffffff',
  surfaceRaised: '#f3eee3',
  line: '#e2d8c3',
  textPrimary: '#1e293b',
  textSecondary: '#475569',
  textMuted: '#556377',
  accent: '#059669',
  accentText: '#047857',
  gold: '#d97706',
  goldText: '#b45309',
  danger: '#dc2626',
  info: '#2563eb',
  worshipPrayer: '#059669',
  worshipSunnah: '#c46704',
  worshipAdhkar: '#2563eb',
  worshipFasting: '#047857',
  worshipQuran: '#b45309',
} as const;

const darkPalette = {
  surfacePage: '#0b0f10',
  surfaceCard: '#14191b',
  surfaceRaised: '#1d2427',
  line: '#252e32',
  textPrimary: '#f3f5f6',
  textSecondary: '#a3adb3',
  textMuted: '#8b969c',
  accent: '#10b981',
  accentText: '#10b981',
  gold: '#f59e0b',
  goldText: '#f59e0b',
  danger: '#f87171',
  info: '#60a5fa',
  worshipPrayer: '#10b981',
  worshipSunnah: '#f59e0b',
  worshipAdhkar: '#60a5fa',
  worshipFasting: '#34d399',
  worshipQuran: '#fbbf24',
} as const;

export const colors = {
  light: lightPalette,
  dark: darkPalette,
  // Spiritual Gold (aligned with index.css --gold / --gold-text)
  spiritual: {
    amber: darkPalette.gold,
    gold: lightPalette.gold,
    goldText: lightPalette.goldText,
  },
  // Semantic Status Colors (aligned with index.css :root & .dark)
  status: {
    success: lightPalette.accent,
    warning: lightPalette.gold,
    danger: lightPalette.danger,
    info: lightPalette.info,
  },
  statusDark: {
    success: darkPalette.accent,
    warning: darkPalette.gold,
    danger: darkPalette.danger,
    info: darkPalette.info,
  },
  // Worship Data-Mark Colors (aligned with index.css --worship-*)
  worship: {
    light: {
      prayer: lightPalette.worshipPrayer,
      sunnah: lightPalette.worshipSunnah,
      adhkar: lightPalette.worshipAdhkar,
      fasting: lightPalette.worshipFasting,
      quran: lightPalette.worshipQuran,
    },
    dark: {
      prayer: darkPalette.worshipPrayer,
      sunnah: darkPalette.worshipSunnah,
      adhkar: darkPalette.worshipAdhkar,
      fasting: darkPalette.worshipFasting,
      quran: darkPalette.worshipQuran,
    },
  },
  // Surface Neutrals (Light & Dark, aligned with index.css)
  neutral: {
    bgLight: lightPalette.surfacePage,
    bgDark: darkPalette.surfacePage,
    cardLight: lightPalette.surfaceCard,
    cardDark: darkPalette.surfaceCard,
    cardElevatedLight: lightPalette.surfaceRaised,
    cardElevatedDark: darkPalette.surfaceRaised,
    borderLight: lightPalette.line,
    borderDark: darkPalette.line,
    textPrimaryLight: lightPalette.textPrimary,
    textPrimaryDark: darkPalette.textPrimary,
    textSecondaryLight: lightPalette.textSecondary,
    textSecondaryDark: darkPalette.textSecondary,
    textMutedLight: lightPalette.textMuted,
    textMutedDark: darkPalette.textMuted,
  },
};

export const typography = {
  fontFamily: {
    sans: '"Cairo", "Inter", ui-sans-serif, system-ui, sans-serif',
    mono: '"JetBrains Mono", monospace',
  },
  // Standardized Accessible Scale (Minimum Arabic text size >= 13px)
  scale: {
    xs: '13px',    // Minimum caption/label size
    sm: '14px',    // Secondary body text, details
    base: '16px',  // Standard body text
    lg: '18px',    // Card headings, subheaders
    xl: '20px',    // Section titles
    '2xl': '24px', // Screen titles, main metrics
    '3xl': '30px', // Hero titles
    '4xl': '36px', // Large counters
  },
  lineHeight: {
    tight: 1.25,
    normal: 1.5,
    relaxed: 1.75,
  },
};

export const spacing = {
  touchMin: '44px', // WCAG AAA touch target size constraint
  containerPadding: {
    mobile: '16px',
    tablet: '24px',
    desktop: '32px',
  },
};

export const radius = {
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '20px',
  pill: '9999px',
};

export const shadows = {
  sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
  md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
  lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
};

export const motion = {
  transitionFast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
  transitionNormal: '250ms cubic-bezier(0.4, 0, 0.2, 1)',
  transitionSlow: '350ms cubic-bezier(0.4, 0, 0.2, 1)',
};

export const accessibility = {
  focusRingClass: 'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
  minTouchTargetClass: 'min-h-11 min-w-11',
};
