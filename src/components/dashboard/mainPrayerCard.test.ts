import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ClockBlock from './blocks/ClockBlock';
import DateHeaderBlock from './blocks/DateHeaderBlock';
import EventTagBlock from './blocks/EventTagBlock';
import GreetingBlock from './blocks/GreetingBlock';
import NextPrayerBlock from './blocks/NextPrayerBlock';
import ProgressBarBlock from './blocks/ProgressBarBlock';
import SunnahQuoteBlock from './blocks/SunnahQuoteBlock';
import { MainPrayerCardPrayersRow } from './MainPrayerCardPrayersRow';
import { formatCountUpLabel, getPrayerWindowTimingInfo } from '../../utils/prayerWindowTiming';
import { getSpiritualWindowAura } from '../../utils/dashboardSky';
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
  /indigo|purple|gradient|font-(extrabold|black)|animate-dynamic-glow|animate-(pulse|bounce|ping|spin)|shadow-\[|\[[0-9.]+px\]|w-[0-9]+\.5|backdrop-blur/;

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

describe('MainPrayerCard unslop + clear glass SSR checks', () => {
  test('DateHeaderBlock keeps moon icon, removes emojis, avoids blur, and has accessible buttons', () => {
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
    assert.ok(html.includes('bg-black/25'));
    assert.ok(html.includes('ضبط'));
    assert.ok(html.includes('aria-label="ضبط التاريخ الهجري:'));
    assert.ok(html.includes('data-touch-target="true"'));
    assertNoUnslopViolations(html, moonSymbol);
    assertButtonsHaveAccessibleNames(html);
  });

  test('getPrayerWindowTimingInfo computes 25% count-up window capped at 60 mins and excludes Sunrise', () => {
    // Dhuhr 12:00 -> Asr 15:15 = 195 mins -> 25% = 48.75 mins
    const dhuhrStart = new Date(2026, 11, 11, 12, 0, 0);
    const infoAtZero = getPrayerWindowTimingInfo(dhuhrStart, SAMPLE_TIMES, 'Dhuhr', 'Asr');
    assert.equal(infoAtZero.isCountUp, true);
    assert.equal(infoAtZero.elapsedMins, 0);
    assert.equal(formatCountUpLabel(infoAtZero.elapsedMins, toArabicNumbers), 'دخل الوقت الآن');

    const dhuhrWithin = new Date(2026, 11, 11, 12, 20, 0);
    const infoWithin = getPrayerWindowTimingInfo(dhuhrWithin, SAMPLE_TIMES, 'Dhuhr', 'Asr');
    assert.equal(infoWithin.isCountUp, true);
    assert.equal(infoWithin.elapsedMins, 20);
    assert.equal(formatCountUpLabel(infoWithin.elapsedMins, toArabicNumbers), 'مضى +٢٠ د');

    const dhuhrPast25Pct = new Date(2026, 11, 11, 12, 50, 0);
    const infoPast = getPrayerWindowTimingInfo(dhuhrPast25Pct, SAMPLE_TIMES, 'Dhuhr', 'Asr');
    assert.equal(infoPast.isCountUp, false);

    // Isha 18:50 -> Fajr 04:45 = 595 mins -> 25% = 148.75 mins, capped at 60 mins
    const ishaWithinCap = new Date(2026, 11, 11, 19, 35, 0); // +45 mins
    const infoIshaWithin = getPrayerWindowTimingInfo(ishaWithinCap, SAMPLE_TIMES, 'Isha', 'Fajr');
    assert.equal(infoIshaWithin.isCountUp, true);
    assert.equal(infoIshaWithin.countUpWindowMins, 60);

    const ishaAtCap = new Date(2026, 11, 11, 19, 50, 0); // +60 mins
    const infoIshaAtCap = getPrayerWindowTimingInfo(ishaAtCap, SAMPLE_TIMES, 'Isha', 'Fajr');
    assert.equal(infoIshaAtCap.isCountUp, false);

    // Sunrise must never count up
    const sunriseTime = new Date(2026, 11, 11, 6, 20, 0);
    const infoSunrise = getPrayerWindowTimingInfo(sunriseTime, SAMPLE_TIMES, 'Sunrise', 'Dhuhr');
    assert.equal(infoSunrise.isCountUp, false);
  });

  test('NextPrayerBlock switches between count-up and countdown, and ProgressBarBlock renders 4-stage colored dots cleanly', () => {
    const countUpNow = new Date(2026, 11, 11, 12, 15, 0);
    const countUpHtml = renderToStaticMarkup(
      React.createElement(NextPrayerBlock, {
        current: 'Dhuhr',
        next: 'Asr',
        now: countUpNow,
        times: SAMPLE_TIMES,
        getArabicPrayerName,
        toArabicNumbers,
        timeRemainingStr: 'باقي ٣ س و ٠ د',
      })
    );
    assert.ok(countUpHtml.includes('مضى +١٥ د'));
    assert.ok(countUpHtml.includes('dark:text-accent'));
    assertNoUnslopViolations(countUpHtml);

    const countdownNow = new Date(2026, 11, 11, 13, 30, 0);
    const nextHtml = renderToStaticMarkup(
      React.createElement(NextPrayerBlock, {
        current: 'Dhuhr',
        next: 'Asr',
        now: countdownNow,
        times: SAMPLE_TIMES,
        getArabicPrayerName,
        toArabicNumbers,
        timeRemainingStr: 'باقي ١ س و ٤٥ د',
      })
    );
    const progressHtml = renderToStaticMarkup(
      React.createElement(ProgressBarBlock, {
        current: 'Dhuhr',
        next: 'Asr',
        now: countdownNow,
        getArabicPrayerName,
        toArabicNumbers,
        getPrayerProgressPercentage: () => 46,
      })
    );

    assert.ok(nextHtml.includes('bg-black/20'));
    assert.ok(nextHtml.includes('bg-worship-prayer'));
    assert.ok(nextHtml.includes('باقي ١ س و ٤٥ د'));
    assert.ok(progressHtml.startsWith('<div '), 'ProgressBarBlock outer wrapper must be a div');
    assert.ok(progressHtml.includes('role="button"'), 'ProgressBarBlock outer div must act as role="button"');
    assert.ok(progressHtml.includes('tabindex="0"'), 'ProgressBarBlock outer div must be keyboard focusable');
    assert.ok(progressHtml.includes('aria-label="الانتقال إلى سجل العبادات والفوائت"'));
    assert.equal(progressHtml.includes('<button'), false, 'ProgressBarBlock must not contain nested <button>');
    assert.equal(progressHtml.includes('overflow-x-auto'), false, 'ProgressBarBlock must not clip via overflow-x-auto');
    assert.equal(progressHtml.includes('عبادات وفوائت'), false, 'ProgressBarBlock must not show redundant عبادات وفوائت label');
    assert.equal(progressHtml.replace(/<[^>]+>/g, '').includes('%'), false, 'ProgressBarBlock must not show percentage text');
    assert.ok(progressHtml.includes('grid-cols-4'));
    assert.ok(progressHtml.includes('bg-accent'));
    assert.ok(progressHtml.includes('bg-info'));
    assert.ok(progressHtml.includes('bg-gold'));
    assert.ok(progressHtml.includes('bg-danger'));
    assert.ok(progressHtml.includes('border-info'), 'Active second-quarter dot should use border-info at 46%');
    assert.ok(progressHtml.includes('data-touch-target="true"'));
    const progressSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/dashboard/blocks/ProgressBarBlock.tsx'),
      'utf8'
    );
    assert.ok(progressSrc.includes('onClick={handleClick}'));
    assert.ok(progressSrc.includes('onKeyDown={handleKeyDown}'));
    const backdropSrc = fs.readFileSync(
      path.resolve(process.cwd(), 'src/components/MosqueBackdrop.tsx'),
      'utf8'
    );
    assert.ok(backdropSrc.includes('object-cover object-top shrink-0'), 'MosqueBackdrop img must anchor to top with shrink-0');
    assertNoUnslopViolations(nextHtml);
    assertNoUnslopViolations(progressHtml);
  });

  test('MainPrayerCardPrayersRow renders separated glass cards, semantic status bars, and rakah-colored Duha bar', () => {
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

    assert.ok(html.includes('bg-gold'));
    assert.ok(html.includes('bg-black/30'), 'Inactive prayer cards must be visually distinct');
    assert.ok(html.includes('border-white/15'), 'Inactive prayer cards must have crisp separated borders');
    assert.ok(html.includes('bg-worship-prayer'));
    assert.ok(html.includes('bg-worship-sunnah'));
    assert.ok(html.includes('bg-danger'));
    assert.ok(html.includes('bg-text-muted'), 'Excused status E must use bg-text-muted');
    assert.ok(html.includes('tabular-nums'));
    assert.ok(html.includes('data-touch-target="true"'));
    assertNoUnslopViolations(html);
    assertButtonsHaveAccessibleNames(html);

    const expectedDuhaColors: Array<[number, string]> = [
      [2, 'bg-info'],
      [4, 'bg-gold'],
      [6, 'bg-worship-prayer'],
      [8, 'bg-worship-fasting'],
    ];
    for (const [rakahs, expectedClass] of expectedDuhaColors) {
      const duhaHtml = renderToStaticMarkup(
        React.createElement(MainPrayerCardPrayersRow, {
          current: 'Sunrise',
          times: SAMPLE_TIMES,
          todayLogs: { Duha: { status: 'A', sunnahBefore: 0, sunnahAfter: 0, extraRakahs: rakahs } },
          now: new Date(2026, 11, 11, 9, 9, 0),
          getArabicPrayerName,
          toArabicNumbers,
          isPrayerInFuture: () => false,
          setShowDuhaQuickLog: () => {},
          setFuturePrayerWarning: () => {},
          setSelectedPrayerToLog: () => {},
        })
      );
      assert.ok(duhaHtml.includes(expectedClass), `Duha with ${rakahs} rakahs must render ${expectedClass}`);
      assert.ok(duhaHtml.includes(`تم تسجيل صلاة الضحى (${toArabicNumbers(rakahs)} ركعات)`));
      assertNoUnslopViolations(duhaHtml);
    }
  });

  test('MainPrayerCardPrayersRow idle state renders instruction bar and clickable labels', () => {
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

  test('ClockBlock reserves identical fixed height in digital and analog modes with clear controls and zero emojis', () => {
    const now = new Date(2026, 11, 11, 14, 25, 0);
    const digitalHtml = renderToStaticMarkup(
      React.createElement(ClockBlock, {
        showAnalogClock: false,
        setShowAnalogClock: () => {},
        renderCardAnalogClock: () => React.createElement('div', null, 'analog'),
        now,
        toArabicNumbers,
        clockFace: 'classic',
        setClockFace: () => {},
      })
    );
    const analogHtml = renderToStaticMarkup(
      React.createElement(ClockBlock, {
        showAnalogClock: true,
        setShowAnalogClock: () => {},
        renderCardAnalogClock: () => React.createElement('div', null, 'analog'),
        now,
        toArabicNumbers,
        clockFace: 'islamic',
        setClockFace: () => {},
      })
    );

    assert.ok(digitalHtml.includes('h-32 sm:h-36'), 'Digital ClockBlock must reserve fixed height');
    assert.ok(analogHtml.includes('h-32 sm:h-36'), 'Analog ClockBlock must reserve identical fixed height');
    assert.ok(digitalHtml.includes('text-5xl sm:text-6xl'), 'Digital clock should fill sky slot comfortably');
    assert.ok(digitalHtml.includes('text-amber-50 dark:text-amber-100'), 'Digital clock should use soft off-white tint');
    assert.ok(digitalHtml.includes('bg-black/20'), 'Digital clock should sit inside subtle translucent backdrop');
    assert.ok(digitalHtml.includes('absolute end-1 top-1/2'), 'Digital toggle button should float at side without shifting clock');
    assert.ok(analogHtml.includes('absolute end-1 top-1/2'), 'Analog toggle button should float at side without shifting dial');
    assert.ok(digitalHtml.includes('bg-black/25'));
    assert.ok(digitalHtml.includes('data-touch-target="true"'));
    assert.ok(analogHtml.includes('bg-gold'));
    assertNoUnslopViolations(digitalHtml);
    assertNoUnslopViolations(analogHtml);
    assertButtonsHaveAccessibleNames(digitalHtml);
    assertButtonsHaveAccessibleNames(analogHtml);
  });

  test('GreetingBlock and SunnahQuoteBlock strip emojis, use semantic tokens, and preserve quote copy', () => {
    const hours = [2, 8, 13, 17];
    for (const h of hours) {
      const d = new Date(2026, 11, 11, h, 0, 0);
      const greetingHtml = renderToStaticMarkup(
        React.createElement(GreetingBlock, { now: d })
      );
      const quoteHtml = renderToStaticMarkup(
        React.createElement(SunnahQuoteBlock, { now: d })
      );
      assert.ok(quoteHtml.includes('bg-black/20'));
      assertNoUnslopViolations(greetingHtml);
      assertNoUnslopViolations(quoteHtml);
    }
  });

  test('EventTagBlock strips incoming emojis at render time and removes gradient/pulse', () => {
    const html = renderToStaticMarkup(
      React.createElement(EventTagBlock, {
        getIslamicEventLabel: () => ({ text: '🌙 غرة شهر رجب ✨', icon: '🌙' }),
      })
    );
    assert.ok(html.includes('غرة شهر رجب'));
    assert.ok(html.includes('bg-black/25'));
    assertNoUnslopViolations(html);
  });

  test('ClockBlock renders symmetric integrated Khushu button cleanly in idle and active states', () => {
    const now = new Date(2026, 11, 11, 14, 25, 0);
    const idleHtml = renderToStaticMarkup(
      React.createElement(ClockBlock, {
        showAnalogClock: false,
        setShowAnalogClock: () => {},
        renderCardAnalogClock: () => React.createElement('div', null, 'analog'),
        now,
        toArabicNumbers,
        clockFace: 'classic',
        setClockFace: () => {},
        khushuStatus: {
          isActive: false,
          remainingTimeText: '15:00',
          isInIqamaWindow: false,
          onOpenSheet: () => {},
        },
      })
    );
    const activeHtml = renderToStaticMarkup(
      React.createElement(ClockBlock, {
        showAnalogClock: false,
        setShowAnalogClock: () => {},
        renderCardAnalogClock: () => React.createElement('div', null, 'analog'),
        now,
        toArabicNumbers,
        clockFace: 'classic',
        setClockFace: () => {},
        khushuStatus: {
          isActive: true,
          remainingTimeText: '١٢:٣٠',
          isInIqamaWindow: false,
          onOpenSheet: () => {},
        },
      })
    );

    assert.ok(idleHtml.includes('خشوع'));
    assert.ok(idleHtml.includes('start-1 top-1/2'));
    assert.ok(activeHtml.includes('١٢:٣٠'));
    assert.ok(activeHtml.includes('border-accent/50'));
    assertNoUnslopViolations(idleHtml);
    assertNoUnslopViolations(activeHtml);
    assertButtonsHaveAccessibleNames(idleHtml);
    assertButtonsHaveAccessibleNames(activeHtml);
  });

  test('getSpiritualWindowAura resolves spiritual glows for Friday response, dawn, duha, and pre-maghrib', () => {
    const fridayAsr = new Date(2026, 11, 11, 16, 0, 0); // Friday Dec 11 2026
    const fridayAura = getSpiritualWindowAura(fridayAsr, SAMPLE_TIMES);
    assert.equal(fridayAura.key, 'friday_response');
    assert.ok(fridayAura.radialBackground);

    const dawn = new Date(2026, 11, 12, 5, 20, 0);
    assert.equal(getSpiritualWindowAura(dawn, SAMPLE_TIMES).key, 'fajr_dawn');

    const duha = new Date(2026, 11, 12, 9, 30, 0);
    assert.equal(getSpiritualWindowAura(duha, SAMPLE_TIMES).key, 'duha');

    const preMaghrib = new Date(2026, 11, 12, 17, 10, 0);
    assert.equal(getSpiritualWindowAura(preMaghrib, SAMPLE_TIMES).key, 'pre_maghrib');
  });
});
