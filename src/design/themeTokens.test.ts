/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { compile } from '@tailwindcss/node';
import { colors, typography } from './tokens';

const indexCssPath = path.resolve(process.cwd(), 'src/index.css');
const indexCss = fs.readFileSync(indexCssPath, 'utf8');

const EXPECTED_LIGHT_TOKENS: Record<string, string> = {
  '--surface-page': '#faf7f0',
  '--surface-card': '#ffffff',
  '--surface-raised': '#f3eee3',
  '--line': '#e2d8c3',
  '--text-primary': '#1e293b',
  '--text-secondary': '#475569',
  '--text-muted': '#556377',
  '--accent': '#059669',
  '--accent-text': '#047857',
  '--gold': '#d97706',
  '--gold-text': '#b45309',
  '--danger': '#dc2626',
  '--info': '#2563eb',
  '--worship-prayer': '#059669',
  '--worship-sunnah': '#c46704',
  '--worship-adhkar': '#2563eb',
  '--worship-fasting': '#047857',
  '--worship-quran': '#b45309',
  '--radius-card': '20px',
  '--radius-row': '12px',
};

const EXPECTED_DARK_TOKENS: Record<string, string> = {
  '--surface-page': '#0b0f10',
  '--surface-card': '#14191b',
  '--surface-raised': '#1d2427',
  '--line': '#252e32',
  '--text-primary': '#f3f5f6',
  '--text-secondary': '#a3adb3',
  '--text-muted': '#8b969c',
  '--accent': '#10b981',
  '--accent-text': '#10b981',
  '--gold': '#f59e0b',
  '--gold-text': '#f59e0b',
  '--danger': '#f87171',
  '--info': '#60a5fa',
  '--worship-prayer': '#10b981',
  '--worship-sunnah': '#f59e0b',
  '--worship-adhkar': '#60a5fa',
  '--worship-fasting': '#34d399',
  '--worship-quran': '#fbbf24',
  '--radius-card': '20px',
  '--radius-row': '12px',
};

const COLOR_TOKEN_NAMES = [
  'surface-page',
  'surface-card',
  'surface-raised',
  'line',
  'text-primary',
  'text-secondary',
  'text-muted',
  'accent',
  'accent-text',
  'gold',
  'gold-text',
  'danger',
  'info',
  'worship-prayer',
  'worship-sunnah',
  'worship-adhkar',
  'worship-fasting',
  'worship-quran',
];

function extractBlockVars(css: string, selectorRegex: RegExp): Record<string, string> {
  const match = css.match(selectorRegex);
  assert.ok(match && match[1], `Missing CSS block matching ${selectorRegex}`);
  const vars: Record<string, string> = {};
  const declRegex = /(--[a-zA-Z0-9-]+)\s*:\s*([^;]+);/g;
  let declMatch: RegExpExecArray | null;
  while ((declMatch = declRegex.exec(match[1])) !== null) {
    vars[declMatch[1]] = declMatch[2].trim();
  }
  return vars;
}

function relativeLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  assert.match(clean, /^[0-9a-fA-F]{6}$/, `Invalid 6-digit hex color: ${hex}`);
  const channels = [0, 2, 4].map((offset) => {
    const srgb = parseInt(clean.slice(offset, offset + 2), 16) / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = relativeLuminance(hexA);
  const l2 = relativeLuminance(hexB);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

describe('index.css design tokens', () => {
  test('preserves existing @variant dark, @theme, and --color-bg-light', () => {
    assert.match(indexCss, /@variant\s+dark\s+\(&:where\(\.dark,\s*\.dark\s+\*\)\);/);
    assert.match(indexCss, /@theme\s*\{[\s\S]*--color-bg-light:\s*#faf7f0;/);
  });

  test('defines every required token in :root (light)', () => {
    const rootVars = extractBlockVars(indexCss, /:root\s*\{([\s\S]*?)\}/);
    for (const [name, expectedValue] of Object.entries(EXPECTED_LIGHT_TOKENS)) {
      assert.equal(
        rootVars[name],
        expectedValue,
        `Expected :root ${name} to be ${expectedValue}, got ${rootVars[name]}`
      );
    }
  });

  test('defines every required token in .dark (dark)', () => {
    const darkVars = extractBlockVars(indexCss, /\.dark\s*\{([\s\S]*?)\}/);
    for (const [name, expectedValue] of Object.entries(EXPECTED_DARK_TOKENS)) {
      assert.equal(
        darkVars[name],
        expectedValue,
        `Expected .dark ${name} to be ${expectedValue}, got ${darkVars[name]}`
      );
    }
  });

  test('enforces WCAG contrast >= 4.5:1 for text tokens and >= 3:1 for worship data marks on page, card, and raised surfaces', () => {
    const rootVars = extractBlockVars(indexCss, /:root\s*\{([\s\S]*?)\}/);
    const darkVars = extractBlockVars(indexCss, /\.dark\s*\{([\s\S]*?)\}/);
    const surfaceKeys = ['--surface-page', '--surface-card', '--surface-raised'];
    const textKeys = ['--text-primary', '--text-secondary', '--text-muted', '--accent-text'];
    const worshipKeys = [
      '--worship-prayer',
      '--worship-sunnah',
      '--worship-adhkar',
      '--worship-fasting',
      '--worship-quran',
    ];

    for (const [modeName, vars] of [
      ['light', rootVars],
      ['dark', darkVars],
    ] as const) {
      for (const surfaceKey of surfaceKeys) {
        const bgHex = vars[surfaceKey];
        for (const textKey of textKeys) {
          const ratio = contrastRatio(vars[textKey], bgHex);
          assert.ok(
            ratio >= 4.5,
            `Expected ${modeName} ${textKey} (${vars[textKey]}) on ${surfaceKey} (${bgHex}) >= 4.5:1, got ${ratio.toFixed(2)}:1`
          );
        }
        for (const markKey of worshipKeys) {
          const ratio = contrastRatio(vars[markKey], bgHex);
          assert.ok(
            ratio >= 3.0,
            `Expected ${modeName} ${markKey} (${vars[markKey]}) on ${surfaceKey} (${bgHex}) >= 3.0:1, got ${ratio.toFixed(2)}:1`
          );
        }
      }

      // Distinct shades when sharing amber (Quran vs Sunnah) or emerald (Prayer vs Fasting)
      assert.notEqual(
        vars['--worship-sunnah'],
        vars['--worship-quran'],
        `Expected ${modeName} --worship-sunnah and --worship-quran to be distinct amber shades`
      );
      assert.notEqual(
        vars['--worship-prayer'],
        vars['--worship-fasting'],
        `Expected ${modeName} --worship-prayer and --worship-fasting to be distinct emerald shades`
      );
    }
  });

  test('keeps src/design/tokens.ts synchronized verbatim with index.css', () => {
    const rootVars = extractBlockVars(indexCss, /:root\s*\{([\s\S]*?)\}/);
    const darkVars = extractBlockVars(indexCss, /\.dark\s*\{([\s\S]*?)\}/);

    // Light palette parity
    assert.equal(colors.light.surfacePage, rootVars['--surface-page']);
    assert.equal(colors.light.surfaceCard, rootVars['--surface-card']);
    assert.equal(colors.light.surfaceRaised, rootVars['--surface-raised']);
    assert.equal(colors.light.line, rootVars['--line']);
    assert.equal(colors.light.textPrimary, rootVars['--text-primary']);
    assert.equal(colors.light.textSecondary, rootVars['--text-secondary']);
    assert.equal(colors.light.textMuted, rootVars['--text-muted']);
    assert.equal(colors.light.accent, rootVars['--accent']);
    assert.equal(colors.light.accentText, rootVars['--accent-text']);
    assert.equal(colors.light.gold, rootVars['--gold']);
    assert.equal(colors.light.goldText, rootVars['--gold-text']);
    assert.equal(colors.light.danger, rootVars['--danger']);
    assert.equal(colors.light.info, rootVars['--info']);
    assert.equal(colors.light.worshipPrayer, rootVars['--worship-prayer']);
    assert.equal(colors.light.worshipSunnah, rootVars['--worship-sunnah']);
    assert.equal(colors.light.worshipAdhkar, rootVars['--worship-adhkar']);
    assert.equal(colors.light.worshipFasting, rootVars['--worship-fasting']);
    assert.equal(colors.light.worshipQuran, rootVars['--worship-quran']);

    // Dark palette parity
    assert.equal(colors.dark.surfacePage, darkVars['--surface-page']);
    assert.equal(colors.dark.surfaceCard, darkVars['--surface-card']);
    assert.equal(colors.dark.surfaceRaised, darkVars['--surface-raised']);
    assert.equal(colors.dark.line, darkVars['--line']);
    assert.equal(colors.dark.textPrimary, darkVars['--text-primary']);
    assert.equal(colors.dark.textSecondary, darkVars['--text-secondary']);
    assert.equal(colors.dark.textMuted, darkVars['--text-muted']);
    assert.equal(colors.dark.accent, darkVars['--accent']);
    assert.equal(colors.dark.accentText, darkVars['--accent-text']);
    assert.equal(colors.dark.gold, darkVars['--gold']);
    assert.equal(colors.dark.goldText, darkVars['--gold-text']);
    assert.equal(colors.dark.danger, darkVars['--danger']);
    assert.equal(colors.dark.info, darkVars['--info']);
    assert.equal(colors.dark.worshipPrayer, darkVars['--worship-prayer']);
    assert.equal(colors.dark.worshipSunnah, darkVars['--worship-sunnah']);
    assert.equal(colors.dark.worshipAdhkar, darkVars['--worship-adhkar']);
    assert.equal(colors.dark.worshipFasting, darkVars['--worship-fasting']);
    assert.equal(colors.dark.worshipQuran, darkVars['--worship-quran']);

    // Shared convenience groups used by components
    assert.equal(colors.neutral.bgLight, rootVars['--surface-page']);
    assert.equal(colors.neutral.bgDark, darkVars['--surface-page']);
    assert.equal(colors.neutral.cardLight, rootVars['--surface-card']);
    assert.equal(colors.neutral.cardDark, darkVars['--surface-card']);
    assert.equal(colors.neutral.cardElevatedLight, rootVars['--surface-raised']);
    assert.equal(colors.neutral.cardElevatedDark, darkVars['--surface-raised']);
    assert.equal(colors.neutral.borderLight, rootVars['--line']);
    assert.equal(colors.neutral.borderDark, darkVars['--line']);
    assert.equal(colors.neutral.textPrimaryLight, rootVars['--text-primary']);
    assert.equal(colors.neutral.textPrimaryDark, darkVars['--text-primary']);
    assert.equal(colors.neutral.textSecondaryLight, rootVars['--text-secondary']);
    assert.equal(colors.neutral.textSecondaryDark, darkVars['--text-secondary']);
    assert.equal(colors.neutral.textMutedLight, rootVars['--text-muted']);
    assert.equal(colors.neutral.textMutedDark, darkVars['--text-muted']);

    assert.equal(colors.status.success, rootVars['--accent']);
    assert.equal(colors.status.warning, rootVars['--gold']);
    assert.equal(colors.status.danger, rootVars['--danger']);
    assert.equal(colors.status.info, rootVars['--info']);
    assert.equal(colors.statusDark.success, darkVars['--accent']);
    assert.equal(colors.statusDark.warning, darkVars['--gold']);
    assert.equal(colors.statusDark.danger, darkVars['--danger']);
    assert.equal(colors.statusDark.info, darkVars['--info']);

    assert.equal(colors.spiritual.gold, rootVars['--gold']);
    assert.equal(colors.spiritual.goldText, rootVars['--gold-text']);
    assert.equal(colors.spiritual.amber, darkVars['--gold']);

    assert.ok(parseInt(typography.scale.xs, 10) >= 13);
  });

  test('maps all semantic tokens in @theme inline and generates Tailwind utilities', async () => {
    const themeInlineVars = extractBlockVars(indexCss, /@theme\s+inline\s*\{([\s\S]*?)\}/);

    for (const token of COLOR_TOKEN_NAMES) {
      assert.equal(
        themeInlineVars[`--color-${token}`],
        `var(--${token})`,
        `Expected @theme inline --color-${token} to reference var(--${token})`
      );
    }
    assert.equal(themeInlineVars['--radius-card'], '20px');
    assert.equal(themeInlineVars['--radius-row'], '12px');

    const compiler = await compile(indexCss, {
      base: path.dirname(indexCssPath),
      onDependency: () => {},
    });
    const utilitiesCss = compiler.build([
      'bg-surface-card',
      'bg-surface-page',
      'bg-surface-raised',
      'text-text-primary',
      'text-text-secondary',
      'text-text-muted',
      'border-line',
      'text-accent',
      'text-accent-text',
      'text-gold',
      'text-gold-text',
      'text-danger',
      'text-info',
      'text-worship-prayer',
      'text-worship-sunnah',
      'text-worship-adhkar',
      'text-worship-fasting',
      'text-worship-quran',
      'rounded-card',
      'rounded-t-card',
      'rounded-row',
      'min-h-11',
      'min-w-11',
    ]);

    assert.match(utilitiesCss, /\.bg-surface-card\s*\{[\s\S]*background-color:\s*var\(--surface-card\)/);
    assert.match(utilitiesCss, /\.text-text-secondary\s*\{[\s\S]*color:\s*var\(--text-secondary\)/);
    assert.match(utilitiesCss, /\.text-accent-text\s*\{[\s\S]*color:\s*var\(--accent-text\)/);
    assert.match(utilitiesCss, /\.text-gold-text\s*\{[\s\S]*color:\s*var\(--gold-text\)/);
    assert.match(utilitiesCss, /\.border-line\s*\{[\s\S]*border-color:\s*var\(--line\)/);
    assert.match(utilitiesCss, /\.text-worship-fasting\s*\{[\s\S]*color:\s*var\(--worship-fasting\)/);
    assert.match(utilitiesCss, /\.rounded-card\s*\{[\s\S]*border-radius:\s*20px/);
    assert.match(utilitiesCss, /\.rounded-t-card\s*\{[\s\S]*border-top-left-radius:\s*20px/);
    assert.match(utilitiesCss, /\.rounded-row\s*\{[\s\S]*border-radius:\s*12px/);
    assert.match(utilitiesCss, /\.min-h-11\s*\{[\s\S]*min-height:\s*calc\(var\(--spacing\)\s*\*\s*11\)/);
  });
});
