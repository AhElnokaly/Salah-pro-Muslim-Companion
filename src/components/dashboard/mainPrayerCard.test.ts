import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import DateHeaderBlock from './blocks/DateHeaderBlock';
import NextPrayerBlock from './blocks/NextPrayerBlock';
import ProgressBarBlock from './blocks/ProgressBarBlock';
import { MainPrayerCardPrayersRow } from './MainPrayerCardPrayersRow';
import type { DailyPrayerLogs, PrayerName, PrayerTimes } from '../../types';

const SAMPLE_TIMES: PrayerTimes = {
  Fajr: '٠٤:٤٥ ص',
  Sunrise: '٠٦:١٥ ص',
  Dhuhr: '١٢:٠٠ م',
  Asr: '٠٣:١٥ م',
  Maghrib: '٠٥:٣٠ م',
  Isha: '٠٦:٥٠ م',
};

const PRAYER_ARABIC_NAMES: Record<PrayerName, string> = {
  Fajr: 'الفجر',
  Sunrise: 'الشروق',
  Dhuhr: 'الظهر',
  Asr: 'العصر',
  Maghrib: 'المغرب',
  Isha: 'العشاء',
};

const getArabicPrayerName = (p: PrayerName): string => PRAYER_ARABIC_NAMES[p];
const toArabicNumbers = (v: string | number): string =>
  String(v).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[Number(d)]);

const EMOJI_RE = /\p{Extended_Pictographic}/u;
const HEX_RE = /#[0-9a-fA-F]{3,8}\b/;
const FORBIDDEN_CLASSES_RE =
  /indigo|purple|gradient|font-(extrabold|black)|animate-dynamic-glow|animate-(pulse|bounce|ping)|shadow-\[|\[[0-9.]+px\]|w-[0-9]+\.5/;

function assertNoUnslopViolations(html: string, allowedChar?: string): void {
  const sanitized = allowedChar ? html.split(allowedChar).join('') : html;
  assert.equal(EMOJI_RE.test(sanitized), false, 'Unexpected emoji found in rendered markup');
  assert.equal(HEX_RE.test(sanitized), false, 'Unexpected raw hex color found in rendered markup');
  assert.equal(
    FORBIDDEN_CLASSES_RE.test(sanitized),
    false,
    `Forbidden unslop class found in rendered markup: ${sanitized.match(FORBIDDEN_CLASSES_RE)?.[0] ?? ''}`
  );
}

function assertButtonsHaveAccessibleNames(html: string): void {
  const buttonMatches = [...html.matchAll(/<button\b([^>]*)>([\s\S]*?)<\/button>/g)];
  assert.ok(buttonMatches.length > 0, 'Expected at least one <button> element');
  for (const [, attrs, inner] of buttonMatches) {
    const hasAriaLabel = /aria-label="[^"]+"/.test(attrs);
    const visibleText = inner.replace(/<[^>]+>/g, '').trim();
    assert.ok(
      hasAriaLabel || visibleText.length > 0,
      'Every clickable button must provide aria-label or visible text'
    );
  }
}

describe('MainPrayerCard unslop SSR checks', () => {
  test('DateHeaderBlock keeps moon icon, removes pencil emoji, uses neutral scrims, and has accessible buttons', () => {
    const moonSymbol = '\u{1F314}';
    const html = renderToStaticMarkup(
      React.createElement(DateHeaderBlock, {
        hijri: { day: 18, month: 6, year: 1448, fullString: '١٨ جمادى الآخرة ١٤٤٨ هـ' },
        gregorianClean: '١١ ديسمبر ٢٠٢٦',
        dayNameArabic: 'الجمعة',
        getMoonPhaseInfo: () => ({ name: 'أحدب متناقص', icon: moonSymbol, illumination: 82 }),
        toArabicNumbers,
      })
    );

    assert.ok(html.includes(moonSymbol), 'Moon phase icon must be preserved');
    assert.ok(html.includes('bg-black/35'));
    assert.ok(html.includes('data-touch-target="true"'));
    assertNoUnslopViolations(html, moonSymbol);
    assertButtonsHaveAccessibleNames(html);
  });

  test('NextPrayerBlock and ProgressBarBlock render with flat tokens, accessible names, and zero forbidden patterns', () => {
    const now = new Date(2026, 11, 11, 13, 30, 0);
    const nextHtml = renderToStaticMarkup(
      React.createElement(NextPrayerBlock, {
        next: 'Asr',
        now,
        times: SAMPLE_TIMES,
        getArabicPrayerName,
        toArabicNumbers,
        timeRemainingStr: '٠١:٤٥',
      })
    );
    const progressHtml = renderToStaticMarkup(
      React.createElement(ProgressBarBlock, {
        current: 'Dhuhr',
        next: 'Asr',
        now,
        getArabicPrayerName,
        toArabicNumbers,
        getPrayerProgressPercentage: () => 46,
      })
    );

    assert.ok(nextHtml.includes('bg-black/35'));
    assert.ok(nextHtml.includes('bg-worship-prayer'));
    assert.ok(progressHtml.includes('bg-white/20'));
    assert.ok(progressHtml.includes('bg-accent'));
    assert.ok(progressHtml.includes('data-touch-target="true"'));
    assertNoUnslopViolations(nextHtml);
    assertNoUnslopViolations(progressHtml);
    assertButtonsHaveAccessibleNames(progressHtml);
  });

  test('MainPrayerCardPrayersRow renders status tokens (including bg-text-muted for E), active surface-card, and zero emojis', () => {
    const now = new Date(2026, 11, 11, 13, 30, 0);
    const todayLogs: DailyPrayerLogs = {
      Fajr: { status: 'A', sunnahBefore: 2, sunnahAfter: 0 },
      Dhuhr: { status: 'E', sunnahBefore: 0, sunnahAfter: 0 },
      Asr: { status: 'B', sunnahBefore: 0, sunnahAfter: 0 },
      Maghrib: { status: 'D', sunnahBefore: 0, sunnahAfter: 0 },
    };

    const html = renderToStaticMarkup(
      React.createElement(MainPrayerCardPrayersRow, {
        current: 'Isha',
        times: SAMPLE_TIMES,
        todayLogs,
        now,
        getArabicPrayerName,
        toArabicNumbers,
        isPrayerInFuture: () => false,
        setShowDuhaQuickLog: () => {},
        setFuturePrayerWarning: () => {},
        setSelectedPrayerToLog: () => {},
      })
    );

    assert.ok(html.includes('bg-surface-card'));
    assert.ok(html.includes('border-line'));
    assert.ok(html.includes('text-text-primary'));
    assert.ok(html.includes('bg-black/25'));
    assert.ok(html.includes('bg-worship-prayer'));
    assert.ok(html.includes('bg-worship-sunnah'));
    assert.ok(html.includes('bg-danger'));
    assert.ok(html.includes('bg-text-muted'), 'Excused status E must use bg-text-muted instead of purple');
    assert.ok(html.includes('data-touch-target="true"'));
    assertNoUnslopViolations(html);
    assertButtonsHaveAccessibleNames(html);
  });

  test('MainPrayerCardPrayersRow idle state renders clean neutral instruction bar and clickable labels', () => {
    const now = new Date(2026, 11, 11, 13, 30, 0);
    const html = renderToStaticMarkup(
      React.createElement(MainPrayerCardPrayersRow, {
        current: 'Dhuhr',
        times: SAMPLE_TIMES,
        todayLogs: { Dhuhr: { status: 'A', sunnahBefore: 4, sunnahAfter: 2 } },
        now,
        getArabicPrayerName,
        toArabicNumbers,
        isPrayerInFuture: () => false,
        setShowDuhaQuickLog: () => {},
        setFuturePrayerWarning: () => {},
        setSelectedPrayerToLog: () => {},
      })
    );

    assert.ok(html.includes('انقر على صلاة لتسجيل الفريضة والسنن'));
    assert.ok(html.includes('الأذان'));
    assertNoUnslopViolations(html);
    assertButtonsHaveAccessibleNames(html);
  });
});
