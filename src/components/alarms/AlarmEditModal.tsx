/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Bell,
  Trash2,
  Check,
  VolumeX,
} from 'lucide-react';
import type {
  AlarmConfig,
  AlarmSoundType,
  AlarmNotifyMode,
  AlarmTimingType,
  PrayerAlarmRelation,
  RelativePrayerTarget,
} from '../../types';
import { FIVE_PRAYERS_ONLY } from '../../utils/alarmUtils';
import { toArabicNumbers } from '../../utils/hijri';
import { playSpiritualSound, stopSpiritualSound } from '../../utils/spiritualAudio';
import { PRESET_NAMES } from './alarmModalConstants';
import { AlarmTimingSection } from './AlarmTimingSection';
import { AlarmSoundAndDaysSection } from './AlarmSoundAndDaysSection';

interface AlarmEditModalProps {
  isOpen: boolean;
  alarm: AlarmConfig | null;
  onClose: () => void;
  onSave: (alarm: AlarmConfig) => void;
  onDelete?: (id: string) => void;
  audioVolume: number;
}

export default function AlarmEditModal({
  isOpen,
  alarm,
  onClose,
  onSave,
  onDelete,
  audioVolume,
}: AlarmEditModalProps) {
  const isEditing = Boolean(alarm);

  // Form State
  const [title, setTitle] = useState('');
  const [timingType, setTimingType] = useState<AlarmTimingType>('prayer_relative');
  const [prayers, setPrayers] = useState<RelativePrayerTarget[]>(FIVE_PRAYERS_ONLY);
  const [relation, setRelation] = useState<PrayerAlarmRelation>('before');
  const [offsetMinutes, setOffsetMinutes] = useState<number>(10);
  const [timeStr, setTimeStr] = useState<string>('05:00');
  const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [soundType, setSoundType] = useState<AlarmSoundType>('reminder');
  const [customSoundId, setCustomSoundId] = useState<string | undefined>(undefined);
  const [customSoundLabel, setCustomSoundLabel] = useState<string | undefined>(undefined);
  const [notifyMode, setNotifyMode] = useState<AlarmNotifyMode>('both');
  const [autoKhushu, setAutoKhushu] = useState<boolean>(false);
  const [khushuDurationMinutes, setKhushuDurationMinutes] = useState<number>(15);

  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);

  const [testPlaying, setTestPlaying] = useState<boolean>(false);
  const [testProgress, setTestProgress] = useState<{ current: number; duration: number }>({ current: 0, duration: 0 });
  const testAudioRef = useRef<HTMLAudioElement | null>(null);

  const stopTestSound = () => {
    stopSpiritualSound(testAudioRef);
    setTestPlaying(false);
    setTestProgress({ current: 0, duration: 0 });
  };

  useEffect(() => {
    if (alarm) {
      setTitle(alarm.title || '');
      setTimingType(alarm.type || (alarm.time ? 'fixed' : 'prayer_relative'));
      setPrayers(alarm.prayers && alarm.prayers.length > 0 ? alarm.prayers : FIVE_PRAYERS_ONLY);
      setRelation(alarm.relation || 'before');
      setOffsetMinutes(alarm.offsetMinutes ?? 10);
      setTimeStr(alarm.time || '05:00');
      setDays(alarm.days || [0, 1, 2, 3, 4, 5, 6]);
      setSoundType(alarm.soundType || 'reminder');
      setCustomSoundId(alarm.customSoundId);
      setCustomSoundLabel(alarm.customSoundLabel);
      setNotifyMode(alarm.notifyMode || 'both');
      setAutoKhushu(Boolean(alarm.autoKhushu));
      setKhushuDurationMinutes(alarm.khushuDurationMinutes || 15);
    } else {
      setTitle('');
      setTimingType('prayer_relative');
      setPrayers(FIVE_PRAYERS_ONLY);
      setRelation('before');
      setOffsetMinutes(10);
      setTimeStr('05:00');
      setDays([0, 1, 2, 3, 4, 5, 6]);
      setSoundType('reminder');
      setCustomSoundId(undefined);
      setCustomSoundLabel(undefined);
      setNotifyMode('both');
      setAutoKhushu(false);
      setKhushuDurationMinutes(15);
    }
    setConfirmDelete(false);
  }, [alarm, isOpen]);

  useEffect(() => {
    if (!isOpen) {
      stopTestSound();
    }
    return () => {
      stopSpiritualSound(testAudioRef);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTestSound = () => {
    if (testPlaying) {
      stopTestSound();
      return;
    }

    if (soundType === 'silent' || notifyMode === 'silent' || notifyMode === 'vibrate') {
      return;
    }

    setTestPlaying(true);
    setTestProgress({ current: 0, duration: 0 });
    playSpiritualSound(
      soundType,
      title || 'تنبيه العبادة',
      audioVolume,
      testAudioRef,
      notifyMode,
      {
        onTimeUpdate: (current, duration) => {
          setTestProgress({ current, duration });
        },
        onEnded: () => {
          setTestPlaying(false);
          setTestProgress({ current: 0, duration: 0 });
        },
        onError: () => {
          setTestPlaying(false);
          setTestProgress({ current: 0, duration: 0 });
        },
      },
      customSoundId
    );
  };

  const handleSoundTypeChange = (nextSound: AlarmSoundType) => {
    if (testPlaying) {
      stopTestSound();
    }
    setSoundType(nextSound);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalTitle = title.trim() || (
      timingType === 'prayer_relative'
        ? `تنبيه ${relation === 'before' ? 'قبل' : relation === 'after' ? 'بعد' : 'موعد'} الصلاة`
        : 'منبه مخصص'
    );

    const updatedAlarm: AlarmConfig = {
      id: alarm ? alarm.id : `custom_alarm_${Date.now()}`,
      title: finalTitle,
      enabled: alarm ? alarm.enabled : true,
      type: timingType,
      days,
      soundType,
      customSoundId: soundType === 'custom_audio' ? customSoundId : undefined,
      customSoundLabel: soundType === 'custom_audio' ? customSoundLabel : undefined,
      notifyMode,
      autoKhushu,
      khushuDurationMinutes: autoKhushu ? khushuDurationMinutes : undefined,
      ...(timingType === 'prayer_relative'
        ? {
            prayers,
            relation,
            offsetMinutes: relation === 'at' ? 0 : offsetMinutes,
            offsetUnit: 'minutes' as const,
          }
        : {
            time: timeStr,
          }
      ),
    };

    onSave(updatedAlarm);
    onClose();
  };

  const executeDelete = () => {
    if (alarm && onDelete) {
      onDelete(alarm.id);
      onClose();
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        id="alarm-edit-modal-card"
        onClick={(e) => e.stopPropagation()}
        className="relative w-full sm:max-w-xl bg-surface-card rounded-t-[28px] sm:rounded-[var(--radius-card)] border-t sm:border border-line shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
      >
        {/* Mobile drag handle */}
        <div className="w-12 h-1 bg-line rounded-full mx-auto mt-2.5 sm:hidden shrink-0" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 sm:px-6 sm:py-4 border-b border-line bg-surface-raised shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 text-accent-text flex items-center justify-center shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-text-primary">
                {isEditing ? 'تعديل المنبه' : 'إضافة تنبيه جديد'}
              </h2>
              <p className="text-[11px] font-medium text-text-muted">
                خصص موعد المنبه واربطه بالصلوات أو بوقت محدد
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="min-h-10 min-w-10 p-2 rounded-[var(--radius-row)] text-text-muted hover:text-text-primary hover:bg-surface-card flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <form
          id="alarm-edit-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 overscroll-contain"
        >
          {/* Title Input */}
          <div className="space-y-1.5">
            <label className="text-xs font-black text-text-primary block">
              اسم المنبه / الغرض:
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: تنبيه قبل الصلاة، صلاة الضحى، قيام الليل..."
              className="w-full min-h-11 bg-surface-raised border border-line rounded-[var(--radius-row)] py-2.5 px-4 text-sm font-bold text-text-primary focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-colors placeholder:text-text-muted"
            />
            <div className="flex gap-1.5 overflow-x-auto pb-1 pt-1 no-scrollbar">
              {PRESET_NAMES.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setTitle(name)}
                  className="shrink-0 text-[11px] font-bold px-3 py-1.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:border-accent/40 hover:text-accent-text transition-colors whitespace-nowrap cursor-pointer"
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {/* Timing Section */}
          <AlarmTimingSection
            timingType={timingType}
            setTimingType={setTimingType}
            prayers={prayers}
            setPrayers={setPrayers}
            relation={relation}
            setRelation={setRelation}
            offsetMinutes={offsetMinutes}
            setOffsetMinutes={setOffsetMinutes}
            timeStr={timeStr}
            setTimeStr={setTimeStr}
          />

          {/* Days Repetition & Sound Melody Section */}
          <AlarmSoundAndDaysSection
            days={days}
            setDays={setDays}
            soundType={soundType}
            setSoundType={handleSoundTypeChange}
            customSoundId={customSoundId}
            setCustomSoundId={(id, label) => {
              setCustomSoundId(id);
              setCustomSoundLabel(label);
            }}
            testPlaying={testPlaying}
            testProgress={testProgress}
            onTestSound={handleTestSound}
          />

          {/* Auto Khushu Option */}
          <div className="p-3.5 rounded-[var(--radius-card)] bg-gold/5 border border-gold/25 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <VolumeX className="w-4 h-4 text-gold-text shrink-0" />
                <div className="min-w-0">
                  <span className="text-xs font-black text-text-primary block">
                    تفعيل وضع الخشوع تلقائياً مع هذا المنبه
                  </span>
                  <span className="text-[11px] text-text-muted block">
                    كتم أصوات وإشعارات الجهاز فور انطلاق المنبه لأداء الصلاة بسكينة
                  </span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={autoKhushu}
                onChange={(e) => setAutoKhushu(e.target.checked)}
                className="w-4 h-4 accent-gold rounded-sm cursor-pointer shrink-0"
              />
            </div>
            {autoKhushu && (
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-gold/20 flex-wrap">
                <span className="text-xs text-text-secondary font-bold">
                  مدة كتم الأصوات:
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {[10, 15, 20, 30, 45].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setKhushuDurationMinutes(mins)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer tabular-nums ${
                        khushuDurationMinutes === mins
                          ? 'bg-gold text-white'
                          : 'bg-surface-raised border border-line text-text-secondary hover:text-text-primary'
                      }`}
                    >
                      {toArabicNumbers(mins)} د
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </form>

        {/* Footer Actions */}
        <div className="shrink-0 p-4 sm:p-5 border-t border-line bg-surface-raised flex items-center justify-between gap-2 flex-wrap">
          <div>
            {isEditing && onDelete && (
              confirmDelete ? (
                <div className="flex items-center gap-1.5 bg-danger/10 p-1 rounded-[var(--radius-row)] border border-danger/25">
                  <span className="text-[11px] font-black text-danger px-1.5">
                    تأكيد؟
                  </span>
                  <button
                    type="button"
                    onClick={executeDelete}
                    className="px-2.5 py-1 rounded-lg text-xs font-black bg-danger hover:bg-danger/90 text-white cursor-pointer"
                  >
                    نعم، احذف
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="px-2 py-1 rounded-lg text-xs font-bold text-text-secondary hover:text-text-primary cursor-pointer"
                  >
                    إلغاء
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="min-h-10 inline-flex items-center gap-1.5 px-3 py-2 rounded-[var(--radius-row)] text-xs font-black text-danger hover:bg-danger/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>حذف المنبه</span>
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-10 px-4 py-2 rounded-[var(--radius-row)] text-xs font-black text-text-secondary hover:bg-surface-card transition-colors cursor-pointer"
            >
              إلغاء
            </button>
            <button
              type="submit"
              form="alarm-edit-form"
              className="min-h-11 inline-flex items-center gap-1.5 px-5 py-2 rounded-[var(--radius-row)] text-xs font-black bg-accent hover:bg-accent/90 text-white transition-colors cursor-pointer whitespace-nowrap"
            >
              <Check className="w-4 h-4" />
              <span>حفظ التنبيه</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }

  return modalContent;
}
