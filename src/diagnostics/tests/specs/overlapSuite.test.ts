/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatOverlapNotificationSummary,
  formatOverlapSuiteReport,
  previewOverlapSuiteSlots,
  T2_COVERAGE_NOTE,
  T4_DND_LABEL,
} from './overlapSuite';
import type { SavedNativeAlarmItem } from '../../../services/athanAlarmPlugin';
import type { OverlapSuiteTestRecord } from '../../../services/khushuModePlugin';

const BASE = 1_700_000_000_000;
const min = (m: number) => BASE + m * 60_000;

test('formatOverlapNotificationSummary matches exact Arabic wording', () => {
  assert.equal(
    formatOverlapNotificationSummary(['PASS', 'FAIL', 'BLOCKED', 'INVALID']),
    'نجح 1، فشل 1، لم يُنفَّذ 2'
  );
  assert.equal(
    formatOverlapNotificationSummary(['PASS', 'PASS', 'PASS', 'PASS']),
    'نجح 4، فشل 0، لم يُنفَّذ 0'
  );
});

test('previewOverlapSuiteSlots binds 1-30m autoKhushu alarms to distinct prayer slots', () => {
  const alarms: SavedNativeAlarmItem[] = [
    {
      requestCode: 1,
      prayerKey: 'dhuhr_today',
      prayerName: 'الظهر',
      timeMs: min(20),
      alarmType: 'athan',
    },
    {
      requestCode: 2,
      prayerKey: 'dhuhr_iqama',
      prayerName: 'إقامة الظهر',
      timeMs: min(30),
      alarmType: 'custom',
      autoKhushu: true,
      durationMinutes: 15,
    },
    {
      requestCode: 3,
      prayerKey: 'asr_today',
      prayerName: 'العصر',
      timeMs: min(120),
      alarmType: 'athan',
    },
    {
      requestCode: 4,
      prayerKey: 'asr_disabled',
      prayerName: 'عصر بدون خشوع',
      timeMs: min(130),
      alarmType: 'custom',
      autoKhushu: false,
      durationMinutes: 15,
    },
    {
      requestCode: 5,
      prayerKey: 'asr_too_far',
      prayerName: 'عصر بعد 40 دقيقة',
      timeMs: min(160),
      alarmType: 'custom',
      autoKhushu: true,
      durationMinutes: 15,
    },
    {
      requestCode: 6,
      prayerKey: 'diag_fake',
      prayerName: 'تشخيصي',
      timeMs: min(125),
      alarmType: 'custom',
      autoKhushu: true,
      durationMinutes: 15,
    },
  ];

  const previews = previewOverlapSuiteSlots(alarms, BASE);
  assert.equal(previews.length, 4);
  assert.equal(previews[0].testId, 'T1');
  assert.equal(previews[0].alarmKey, 'dhuhr_iqama');
  assert.equal(previews[0].blockedReason, undefined);

  assert.equal(previews[1].testId, 'T2');
  assert.equal(previews[1].alarmKey, undefined);
  assert.ok(previews[1].blockedReason);

  assert.equal(previews[2].testId, 'T3');
  assert.ok(previews[2].blockedReason);
  assert.equal(previews[3].testId, 'T4');
  assert.ok(previews[3].blockedReason);
});

test('formatOverlapSuiteReport handles empty state and full records with T2/T4 notes and commit hash', () => {
  const empty = formatOverlapSuiteReport([], null);
  assert.ok(empty.includes('لا توجد نتائج'));

  const records: OverlapSuiteTestRecord[] = [
    {
      suiteId: 'overlap_123',
      testId: 'T2',
      verdict: 'FAIL',
      brokenConditions: ['restore_too_early (earlyBySec=300)'],
      summary: 'فشل T2',
      commitHash: 'abc1234',
      recordedAtMs: min(50),
      coverageNote: T2_COVERAGE_NOTE,
      preTestSnapshot: { ringerMode: 2, interruptionFilter: 1, ringVolume: 5, ringMaxVolume: 7, ringMuted: false },
      preFirstActivationSnapshot: { ringerMode: 2, interruptionFilter: 1, ringVolume: 5, ringMaxVolume: 7, ringMuted: false },
      finalRingerMode: 2,
      finalInterruptionFilter: 1,
      athanStartMs: min(10),
      athanCompleteMs: min(13),
      expectedFirstEndMs: min(35),
      expectedSecondEndMs: min(40),
      laterEndMs: min(40),
      activations: [
        {
          source: 'native_deferred_custom_alarm:dhuhr_iqama',
          timeMs: min(20),
          mode: 'silent',
          durationMinutes: 15,
          savedOriginalRinger: 2,
          savedOriginalFilter: 1,
          result: 'ACTIVATED',
          ringerAfter: 0,
          filterAfter: 1,
          ringVolume: 0,
          ringMaxVolume: 7,
          ringMuted: true,
        },
      ],
      restores: [
        {
          timeMs: min(35),
          source: 'alarm',
          beforeRinger: 0,
          beforeFilter: 1,
          afterRinger: 2,
          afterFilter: 1,
          verified: true,
          executed: true,
        },
      ],
      filterSamples: [
        {
          timeMs: min(12),
          ringerMode: 2,
          interruptionFilter: 2,
          source: 't4_app_set_dnd',
          ringVolume: 4,
          ringMaxVolume: 7,
          ringMuted: false,
        },
      ],
      cleanup: {
        executedRealRestore: false,
        forcedPreTestState: true,
        dndPermissionGranted: true,
        isActiveCleared: true,
        pendingAlarmCleared: true,
        matchesPreTest: true,
        afterRinger: 2,
        afterFilter: 1,
        afterRingVolume: 5,
        afterRingMaxVolume: 7,
        afterRingMuted: false,
      },
    },
    {
      suiteId: 'overlap_123',
      testId: 'T4',
      verdict: 'PASS',
      brokenConditions: [],
      summary: 'نجح T4',
      commitHash: 'abc1234',
      recordedAtMs: min(100),
      dndSourceLabel: T4_DND_LABEL,
    },
  ];

  const report = formatOverlapSuiteReport(records, {
    suiteId: 'overlap_123',
    status: 'COMPLETED',
    commitHash: 'abc1234',
    startedAt: min(0),
    currentIndex: 4,
    queue: ['T1', 'T2', 'T3', 'T4'],
    verdicts: ['PASS', 'FAIL', 'BLOCKED', 'PASS'],
  });

  assert.ok(report.includes('commit=abc1234'));
  assert.ok(report.includes('نجح 2، فشل 1، لم يُنفَّذ 1'));
  assert.ok(report.includes(T2_COVERAGE_NOTE));
  assert.ok(report.includes(T4_DND_LABEL));
  assert.ok(report.includes('restore_too_early'));
  assert.ok(report.includes('native_deferred_custom_alarm:dhuhr_iqama'));
  assert.ok(report.includes('isActiveCleared=true'));
  assert.ok(report.includes('forcedPreTestState=true'));
  assert.ok(report.includes('dndPermissionGranted=true'));
  assert.ok(report.includes('ringVol=4/7, muteRing=false'));
  assert.ok(report.includes('source=t4_app_set_dnd'));
  assert.ok(report.includes('عينات الصوت والفلتر (1):'));
});

test('formatOverlapSuiteReport prints athan stop reason/source and ringerUntouched flag', () => {
  const report = formatOverlapSuiteReport([
    {
      suiteId: 'overlap_stop',
      testId: 'T4',
      verdict: 'INVALID',
      brokenConditions: ['athan_stopped_by_user (reason=user_stop, source=notification_stop)'],
      summary: 'أوقف المستخدم الأذان يدوياً',
      commitHash: 'def5678',
      recordedAtMs: min(30),
      athanStartMs: min(10),
      athanStopMs: min(11),
      athanStopReason: 'user_stop',
      athanStopSource: 'notification_stop',
      activations: [
        {
          source: 'native_deferred_custom_alarm:asr_iqama',
          timeMs: min(15),
          mode: 'dnd',
          durationMinutes: 15,
          savedOriginalRinger: 0,
          savedOriginalFilter: 2,
          ringerUntouchedForDnd: true,
          result: 'ACTIVATED',
          ringerAfter: 0,
          filterAfter: 4,
        },
      ],
    },
  ]);

  assert.ok(report.includes('reason=user_stop, source=notification_stop'));
  assert.ok(report.includes('ringerUntouched=true'));
});
