/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { compile } from '@tailwindcss/node';

const indexCssPath = path.resolve(process.cwd(), 'src/index.css');
const indexCss = fs.readFileSync(indexCssPath, 'utf8');

const EXPECTED_LIGHT_TOKENS: Record<string, string> = {
  '--surface-page': '#faf7f0',
  '--surface-card': '#ffffff',
  '--surface-raised': '#f3eee3',
  '--line': '#e2d8c3',
  '--text-primary': '#1e293b',
  '--text-secondary': '#475569',
  '--text-muted': '#64748b',
  '--accent': '#059669',
  '--accent-text': '#047857',
  '--gold': '#d97706',
  '--gold-text': '#b45309',
  '--danger': '#dc2626',
  '--info': '#2563eb',
  '--worship-prayer': '#059669',
  '--worship-sunnah': '#d97706',
  '--worship-adhkar': '#2563eb',
  '--worship-fasting': '#0d9488',
  '--worship-quran': '#475569',
  '--radius-card': '20px',
  '--radius-row': '12px',
};

const EXPECTED_DARK_TOKENS: Record<string, string> = {
  '--surface-page': '#0e1217',
  '--surface-card': '#161e2e',
  '--surface-raised': '#1f293d',
  '--line': '#2a364f',
  '--text-primary': '#f8fafc',
  '--text-secondary': '#94a3b8',
  '--text-muted': '#7b8aa0',
  '--accent': '#10b981',
  '--accent-text': '#10b981',
  '--gold': '#f59e0b',
  '--gold-text': '#f59e0b',
  '--danger': '#f87171',
  '--info': '#60a5fa',
  '--worship-prayer': '#10b981',
  '--worship-sunnah': '#f59e0b',
  '--worship-adhkar': '#60a5fa',
  '--worship-fasting': '#14b8a6',
  '--worship-quran': '#cbd5e1',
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
      'rounded-row',
    ]);

    assert.match(utilitiesCss, /\.bg-surface-card\s*\{[\s\S]*background-color:\s*var\(--surface-card\)/);
    assert.match(utilitiesCss, /\.text-text-secondary\s*\{[\s\S]*color:\s*var\(--text-secondary\)/);
    assert.match(utilitiesCss, /\.text-accent-text\s*\{[\s\S]*color:\s*var\(--accent-text\)/);
    assert.match(utilitiesCss, /\.text-gold-text\s*\{[\s\S]*color:\s*var\(--gold-text\)/);
    assert.match(utilitiesCss, /\.border-line\s*\{[\s\S]*border-color:\s*var\(--line\)/);
    assert.match(utilitiesCss, /\.text-worship-fasting\s*\{[\s\S]*color:\s*var\(--worship-fasting\)/);
    assert.match(utilitiesCss, /\.rounded-card\s*\{[\s\S]*border-radius:\s*20px/);
    assert.match(utilitiesCss, /\.rounded-row\s*\{[\s\S]*border-radius:\s*12px/);
  });
});
