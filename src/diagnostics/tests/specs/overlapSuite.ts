/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { SavedNativeAlarmItem } from '../../../services/athanAlarmPlugin';
import type {
  OverlapSuiteState,
  OverlapSuiteTestRecord,
  OverlapTestId,
  OverlapVerdict,
} from '../../../services/khushuModePlugin';

export const OVERLAP_SUITE_TEST_IDS: readonly OverlapTestId[] = ['T1', 'T2', 'T3', 'T4'] as const;

export const OVERLAP_SUITE_LABELS: Record<OverlapTestId, { title: string; summary: string }> = {
  T1: {
    title: 'T1: DND من التطبيق ← خشوع المنبه',
    summary: 'يثبت أن المنبه لا يُضعف أو يلغي عدم الإزعاج',
  },
  T2: {
    title: 'T2: خشوع المنبه ← بطاقة الهيرو (native manual_ui)',
    summary: 'يثبت أن المصدر الثاني لا يحفظ الصامت كحالة أصلية',
  },
  T3: {
    title: 'T3: صامت يدوي من التطبيق ← خشوع المنبه',
    summary: 'العكس الزمني لاختبار T2',
  },
  T4: {
    title: 'T4: DND مفعّل من التطبيق ← خشوع المنبه',
    summary: 'يثبت أن الاستعادة تعود إلى DND وليس إلى الوضع العادي',
  },
};

export const T4_DND_LABEL = 'app-set DND';
export const T2_COVERAGE_NOTE =
  'Hero Card UI (ClockBlock/KhushuModeSheet/useKhushuMode/Capacitor bridge) is not covered; triggered natively with origin=manual_ui.';

export const BINDING_MIN_AFTER_ATHAN_MS = 60_000;
export const BINDING_MAX_AFTER_ATHAN_MS = 30 * 60_000;
export const START_BUFFER_MS = 15_000;
export const T1_T3_PRE_ALARM_LEAD_MS = 5 * 60_000;

export interface OverlapSlotPreview {
  testId: OverlapTestId;
  prayerSlotKey?: string;
  prayerName?: string;
  athanKey?: string;
  athanTimeMs?: number;
  alarmKey?: string;
  alarmName?: string;
  alarmTimeMs?: number;
  alarmDurationMinutes?: number;
  blockedReason?: string;
}

export function normalizePrayerToken(raw?: string | null): string {
  if (!raw) return '';
  const clean = raw.trim().toLowerCase();
  if (clean.includes('fajr') || clean.includes('فجر')) return 'fajr';
  if (clean.includes('dhuhr') || clean.includes('ظهر')) return 'dhuhr';
  if (clean.includes('asr') || clean.includes('عصر')) return 'asr';
  if (clean.includes('maghrib') || clean.includes('مغرب')) return 'maghrib';
  if (clean.includes('isha') || clean.includes('عشاء')) return 'isha';
  return '';
}

/**
 * Read-only preview mirroring native KhushuOverlapSuitePolicy.findNextSuitableSlot
 * (1 to 30 min after the same prayer's athan, distinct prayer slots per test).
 */
export function previewOverlapSuiteSlots(
  alarms: SavedNativeAlarmItem[],
  nowMs: number = Date.now()
): OverlapSlotPreview[] {
  const realAlarms = (alarms || []).filter((a) => !a.prayerKey?.startsWith('diag_'));
  const athans = realAlarms
    .filter((a) => a.alarmType === 'athan' && a.timeMs >= nowMs + START_BUFFER_MS)
    .sort((a, b) => a.timeMs - b.timeMs);

  const khushuCustom = realAlarms
    .filter((a) => a.alarmType === 'custom' && a.autoKhushu === true)
    .sort((a, b) => a.timeMs - b.timeMs);

  const usedSlots = new Set<string>();
  const previews: OverlapSlotPreview[] = [];

  for (const testId of OVERLAP_SUITE_TEST_IDS) {
    if (athans.length === 0) {
      previews.push({ testId, blockedReason: 'لا توجد صلاة أذان قادمة متاحة للربط.' });
      continue;
    }
    if (khushuCustom.length === 0) {
      previews.push({
        testId,
        blockedReason: 'لا يوجد منبه مخصص مفعّل عليه الخشوع التلقائي (autoKhushu=true).',
      });
      continue;
    }

    let hadWindowButUsed = false;
    let hadWindowButShortLead = false;
    let matched: OverlapSlotPreview | null = null;

    for (const athan of athans) {
      const athanToken =
        normalizePrayerToken(athan.prayerKey) || normalizePrayerToken(athan.prayerName);
      if (!athanToken) continue;

      const slotKey = `${athanToken}_${Math.floor(athan.timeMs / 60_000)}`;
      const custom = khushuCustom.find((c) => {
        const delta = c.timeMs - athan.timeMs;
        if (delta < BINDING_MIN_AFTER_ATHAN_MS || delta > BINDING_MAX_AFTER_ATHAN_MS) {
          return false;
        }
        const customToken = normalizePrayerToken(c.prayerKey);
        return customToken ? customToken === athanToken : true;
      });
      if (!custom) continue;

      if (usedSlots.has(slotKey)) {
        hadWindowButUsed = true;
        continue;
      }

      const earliestActionMs =
        testId === 'T1' || testId === 'T3'
          ? custom.timeMs - T1_T3_PRE_ALARM_LEAD_MS
          : athan.timeMs;

      if (earliestActionMs < nowMs + START_BUFFER_MS) {
        hadWindowButShortLead = true;
        continue;
      }

      usedSlots.add(slotKey);
      matched = {
        testId,
        prayerSlotKey: slotKey,
        prayerName: athan.prayerName || athanToken,
        athanKey: athan.prayerKey,
        athanTimeMs: athan.timeMs,
        alarmKey: custom.prayerKey,
        alarmName: custom.prayerName || custom.prayerKey,
        alarmTimeMs: custom.timeMs,
        alarmDurationMinutes: Math.max(1, custom.durationMinutes ?? 15),
      };
      break;
    }

    if (matched) {
      previews.push(matched);
    } else if (hadWindowButUsed && !hadWindowButShortLead) {
      previews.push({
        testId,
        blockedReason: 'كل مواقيت الصلاة المناسبة محجوزة لاختبارات أخرى في نفس المجموعة.',
      });
    } else if (hadWindowButShortLead) {
      previews.push({
        testId,
        blockedReason: 'أقرب منبه خشوع تلقائي بعد الأذان لا يوفر مهلة كافية قبل بدء الخطوة الأولى.',
      });
    } else {
      previews.push({
        testId,
        blockedReason: 'لا يوجد منبه خشوع تلقائي (autoKhushu=true) خلال 1 إلى 30 دقيقة بعد أذان نفس الصلاة.',
      });
    }
  }

  return previews;
}

/**
 * Decision #4: Exact suite completion notification summary wording.
 */
export function getUnselectedOverlapTestIds(state?: OverlapSuiteState | null): OverlapTestId[] {
  if (!state?.queue || state.queue.length === 0) return [];
  const selected = new Set(state.queue);
  return OVERLAP_SUITE_TEST_IDS.filter((id) => !selected.has(id));
}

export function formatOverlapNotificationSummary(
  verdicts: OverlapVerdict[],
  notSelectedCount: number = 0
): string {
  const passed = verdicts.filter((v) => v === 'PASS').length;
  const failed = verdicts.filter((v) => v === 'FAIL').length;
  const notRun =
    verdicts.filter((v) => v === 'BLOCKED' || v === 'INVALID').length +
    Math.max(0, notSelectedCount);
  return `نجح ${passed}، فشل ${failed}، لم يُنفَّذ ${notRun}`;
}

export function formatRingerLabel(mode?: number | null): string {
  if (mode === 0) return 'SILENT(0)';
  if (mode === 1) return 'VIBRATE(1)';
  if (mode === 2) return 'NORMAL(2)';
  return `UNKNOWN(${mode ?? 'n/a'})`;
}

export function formatFilterLabel(filter?: number | null): string {
  if (filter === 1) return 'ALL(1)';
  if (filter === 2) return 'PRIORITY(2)';
  if (filter === 3) return 'NONE(3)';
  if (filter === 4) return 'ALARMS(4)';
  if (filter === 0) return 'UNKNOWN(0)';
  return `UNKNOWN(${filter ?? 'n/a'})`;
}

function fmtTime(ms?: number | null): string {
  if (!ms || ms <= 0) return 'n/a';
  try {
    return `${new Date(ms).toISOString()} (${ms})`;
  } catch {
    return String(ms);
  }
}

function fmtRingVolume(vol?: number | null, maxVol?: number | null, muted?: boolean | null): string {
  if (vol === undefined || vol === null || vol < 0) return '';
  const maxPart = maxVol !== undefined && maxVol !== null && maxVol >= 0 ? `/${maxVol}` : '';
  const mutePart = muted !== undefined && muted !== null ? `, muteRing=${muted}` : '';
  return `, ringVol=${vol}${maxPart}${mutePart}`;
}

export function formatOverlapSuiteReport(
  results: OverlapSuiteTestRecord[],
  state?: OverlapSuiteState | null
): string {
  const lines: string[] = [];

  const unselectedIds = getUnselectedOverlapTestIds(state);

  if (state) {
    lines.push(`حالة المجموعة: ${state.status} | suiteId=${state.suiteId} | commit=${state.commitHash}`);
    if (state.queue && state.queue.length > 0 && state.queue.length < OVERLAP_SUITE_TEST_IDS.length) {
      lines.push(`نطاق التشغيل: اختبار منفرد (${state.queue.join(', ')})`);
    }
    if (state.callDetectionMode) {
      lines.push(`آلية كشف المكالمات: ${state.callDetectionMode} (بدون READ_PHONE_STATE)`);
    }
    if (state.verdicts && state.verdicts.length > 0) {
      lines.push(`الملخص: ${formatOverlapNotificationSummary(state.verdicts, unselectedIds.length)}`);
    }
    if (unselectedIds.length > 0) {
      lines.push(`الاختبارات غير المحددة (لم تُنفَّذ): ${unselectedIds.join(', ')}`);
    }
    if (state.stopReason) {
      lines.push(`سبب التوقف: ${state.stopReason}`);
    }
    if (state.activeTest) {
      lines.push(
        `الاختبار النشط حالياً: ${state.activeTest.testId} (phase=${state.activeTest.phase})` +
          (state.activeTest.slot ? ` | ${state.activeTest.slot.prayerName} -> ${state.activeTest.slot.alarmName}` : '')
      );
    }
  }

  if (!results || results.length === 0) {
    lines.push('لا توجد نتائج مسجّلة لمجموعة اختبارات تداخل الخشوع بعد.');
    for (const id of unselectedIds) {
      lines.push(`--- ${id} | الحكم: لم يُنفَّذ (NOT_RUN - غير محدد) ---`);
    }
    return lines.join('\n');
  }

  for (const rec of results) {
    lines.push('');
    lines.push(`--- ${rec.testId} | الحكم: ${rec.verdict} | commit=${rec.commitHash} | suiteId=${rec.suiteId} ---`);
    if (rec.summary) {
      lines.push(`الخلاصة: ${rec.summary}`);
    }
    if (rec.brokenConditions && rec.brokenConditions.length > 0) {
      lines.push(`الشروط المخالفة: ${rec.brokenConditions.join('; ')}`);
    }
    if (rec.dndSourceLabel) {
      lines.push(`مصدر DND: ${rec.dndSourceLabel}`);
    }
    if (rec.coverageNote) {
      lines.push(`ملاحظة التغطية: ${rec.coverageNote}`);
    }
    if (rec.durationWarning) {
      lines.push(`تحذير المدة: ${rec.durationWarning}`);
    }
    if (rec.slot) {
      lines.push(
        `الربط: صلاة=${rec.slot.prayerName} (${rec.slot.athanKey}) @ ${fmtTime(rec.slot.athanTimeMs)} | ` +
          `منبه=${rec.slot.alarmName} (${rec.slot.alarmKey}) @ ${fmtTime(rec.slot.alarmTimeMs)} ` +
          `duration=${rec.slot.alarmDurationMinutes}m mode=${rec.slot.alarmKhushuMode}`
      );
    }
    if (rec.preTestSnapshot) {
      lines.push(
        `preTestSnapshot: ringer=${formatRingerLabel(rec.preTestSnapshot.ringerMode)}, filter=${formatFilterLabel(rec.preTestSnapshot.interruptionFilter)}` +
          fmtRingVolume(rec.preTestSnapshot.ringVolume, rec.preTestSnapshot.ringMaxVolume, rec.preTestSnapshot.ringMuted)
      );
    }
    if (rec.preFirstActivationSnapshot) {
      lines.push(
        `preFirstActivationSnapshot: ringer=${formatRingerLabel(rec.preFirstActivationSnapshot.ringerMode)}, filter=${formatFilterLabel(rec.preFirstActivationSnapshot.interruptionFilter)}` +
          fmtRingVolume(
            rec.preFirstActivationSnapshot.ringVolume,
            rec.preFirstActivationSnapshot.ringMaxVolume,
            rec.preFirstActivationSnapshot.ringMuted
          )
      );
    }
    const stopPart =
      rec.athanStopMs && rec.athanStopMs > 0
        ? ` | stop=${fmtTime(rec.athanStopMs)} (reason=${rec.athanStopReason || 'n/a'}, source=${rec.athanStopSource || 'n/a'})`
        : '';
    lines.push(
      `الأذان: start=${fmtTime(rec.athanStartMs)} | complete=${fmtTime(rec.athanCompleteMs)}${stopPart}`
    );
    lines.push(
      `النهايات المتوقعة: end1=${fmtTime(rec.expectedFirstEndMs)} | end2=${fmtTime(rec.expectedSecondEndMs)} | laterEnd=${fmtTime(rec.laterEndMs)}`
    );
    lines.push(
      `الحالة النهائية (قبل التنظيف): ringer=${formatRingerLabel(rec.finalRingerMode)}, filter=${formatFilterLabel(rec.finalInterruptionFilter)}`
    );

    if (rec.activations && rec.activations.length > 0) {
      lines.push(`التفعيلات (${rec.activations.length}):`);
      for (const a of rec.activations) {
        const untouchedPart =
          a.ringerUntouchedForDnd !== undefined ? `, ringerUntouched=${a.ringerUntouchedForDnd}` : '';
        lines.push(
          `  - [${fmtTime(a.timeMs)}] source=${a.source}, mode=${a.mode}, dur=${a.durationMinutes}m, result=${a.result}, ` +
            `savedOrigRinger=${a.savedOriginalRinger ?? 'null'}, savedOrigFilter=${a.savedOriginalFilter ?? 'null'}${untouchedPart}, ` +
            `after=(${formatRingerLabel(a.ringerAfter)}, ${formatFilterLabel(a.filterAfter)})` +
            fmtRingVolume(a.ringVolume, a.ringMaxVolume, a.ringMuted)
        );
      }
    } else {
      lines.push('التفعيلات: (لا يوجد)');
    }

    if (rec.restores && rec.restores.length > 0) {
      lines.push(`الاستعادات (${rec.restores.length}):`);
      for (const r of rec.restores) {
        lines.push(
          `  - [${fmtTime(r.timeMs)}] source=${r.source}, verified=${r.verified}, executed=${r.executed}, ` +
            `before=(${formatRingerLabel(r.beforeRinger)}, ${formatFilterLabel(r.beforeFilter)}), ` +
            `after=(${formatRingerLabel(r.afterRinger)}, ${formatFilterLabel(r.afterFilter)})`
        );
      }
    } else {
      lines.push('الاستعادات: (لا يوجد)');
    }

    if (rec.filterSamples && rec.filterSamples.length > 0) {
      lines.push(`عينات الصوت والفلتر (${rec.filterSamples.length}):`);
      for (const s of rec.filterSamples) {
        lines.push(
          `  - [${fmtTime(s.timeMs)}] source=${s.source}, ringer=${formatRingerLabel(s.ringerMode)}, filter=${formatFilterLabel(s.interruptionFilter)}` +
            fmtRingVolume(s.ringVolume, s.ringMaxVolume, s.ringMuted)
        );
      }
    }

    if (rec.expectedVsActual && rec.expectedVsActual.length > 0) {
      lines.push('المتوقع مقابل الفعلي:');
      for (const item of rec.expectedVsActual) {
        lines.push(
          `  - ${item.parameter}: expected=${item.expected}, actual=${item.actual}, match=${item.match}`
        );
      }
    }

    if (rec.cleanup) {
      const forcedPart =
        rec.cleanup.forcedPreTestState !== undefined ? `, forcedPreTestState=${rec.cleanup.forcedPreTestState}` : '';
      const dndPermPart =
        rec.cleanup.dndPermissionGranted !== undefined ? `, dndPermissionGranted=${rec.cleanup.dndPermissionGranted}` : '';
      lines.push(
        `التنظيف (بعد الحكم): executedRealRestore=${rec.cleanup.executedRealRestore}${forcedPart}${dndPermPart}, ` +
          `isActiveCleared=${rec.cleanup.isActiveCleared}, pendingAlarmCleared=${rec.cleanup.pendingAlarmCleared}, ` +
          `matchesPreTest=${rec.cleanup.matchesPreTest}, ` +
          `after=(${formatRingerLabel(rec.cleanup.afterRinger)}, ${formatFilterLabel(rec.cleanup.afterFilter)})` +
          fmtRingVolume(rec.cleanup.afterRingVolume, rec.cleanup.afterRingMaxVolume, rec.cleanup.afterRingMuted) +
          (rec.cleanup.errors && rec.cleanup.errors.length > 0
            ? `, errors=${rec.cleanup.errors.join(' | ')}`
            : '')
      );
    }
  }

  for (const id of unselectedIds) {
    lines.push('');
    lines.push(`--- ${id} | الحكم: لم يُنفَّذ (NOT_RUN - غير محدد) ---`);
  }

  return lines.join('\n');
}
