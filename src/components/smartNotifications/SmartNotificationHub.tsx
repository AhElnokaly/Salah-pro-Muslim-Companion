/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Play,
  Pause,
  BookOpen,
  Sparkles,
  Volume2,
  Settings2,
  Send,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Flame,
  Landmark,
} from 'lucide-react';
import { useSmartNotifications } from '../../hooks/useSmartNotifications';
import { toArabicNumbers } from '../../utils/hijri';
import { QuranReadingModal } from './QuranReadingModal';

interface SmartNotificationHubProps {
  cityName: string;
  hijriFullString: string;
  nextPrayerNameArabic: string;
  nextPrayerTimeFormatted: string;
  remainingMsToNextPrayer?: number;
  countdownFormatted?: string;
  onNavigateToPrayerTimes?: () => void;
  onNavigateToAdhkar?: (type: 'morning' | 'evening') => void;
}

export const SmartNotificationHub: React.FC<SmartNotificationHubProps> = ({
  cityName,
  hijriFullString,
  nextPrayerNameArabic,
  nextPrayerTimeFormatted,
  remainingMsToNextPrayer = 0,
  countdownFormatted,
  onNavigateToPrayerTimes,
  onNavigateToAdhkar,
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [toastFeedback, setToastFeedback] = useState<string | null>(null);

  const smart = useSmartNotifications({
    cityName,
    hijriFullString,
    nextPrayerNameArabic,
    nextPrayerTimeFormatted,
    remainingMsToNextPrayer,
    countdownFormatted,
  });

  const showToast = (msg: string) => {
    setToastFeedback(msg);
    setTimeout(() => setToastFeedback(null), 3000);
  };

  const handleTestNotification = async (type: 'ongoing_prayer' | 'listening' | 'reading' | 'adhkar') => {
    const success = await smart.triggerTestNotification(type);
    if (success) {
      showToast('تم إرسال الإشعار بنجاح إلى ستارة التنبيهات');
    } else {
      showToast('يرجى التأكد من السماح بالإشعارات في المتصفح أو التطبيق');
    }
  };

  const handleOpenCanonicalSettings = () => {
    window.dispatchEvent(
      new CustomEvent('change-settings-subtab', {
        detail: { subTab: 'smartNotifications' },
      })
    );
  };

  return (
    <div
      id="smart-notification-hub-root"
      className="w-full rounded-[var(--radius-card)] bg-surface-card text-text-primary p-4 sm:p-5 border border-line space-y-4"
      dir="rtl"
    >
      {/* SECTION TITLE & ACTION BAR */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-info/10 text-info flex items-center justify-center border border-info/25 shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-black text-text-primary flex items-center gap-1.5 flex-wrap">
              <span>ستارة الإشعارات التفاعلية</span>
              <span className="text-[10px] px-2 py-0.5 rounded-[var(--radius-row)] bg-accent/10 text-accent-text font-bold border border-accent/25">
                مباشر
              </span>
            </h3>
            <p className="text-[11px] text-text-muted">
              محاكاة وتجربة الإشعارات الدقيقة على شاشة القفل وستارة الهاتف
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            id="btn-open-smart-notif-settings"
            onClick={handleOpenCanonicalSettings}
            className="min-h-10 min-w-10 p-2 rounded-[var(--radius-row)] bg-surface-raised hover:bg-surface-page text-text-secondary hover:text-text-primary transition-colors border border-line flex items-center justify-center cursor-pointer"
            title="تخصيص الإشعارات"
          >
            <Settings2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* TOAST FEEDBACK */}
      {toastFeedback && (
        <div className="p-2.5 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 text-accent-text text-xs font-bold text-center">
          {toastFeedback}
        </div>
      )}

      {/* 1. ONGOING LIVE PRAYER CARD (شريط الصلاة الحي الدائم) */}
      {smart.settings.ongoingPrayerBar.enabled && (
        <div
          id="notif-card-ongoing-prayer"
          className="relative overflow-hidden rounded-[var(--radius-card)] bg-surface-raised border border-line p-3.5 sm:p-4 transition-colors"
        >
          <div className="flex items-center justify-between gap-3">
            {/* Right: Mosque Icon & Text */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-11 h-11 rounded-[var(--radius-row)] bg-info/10 border border-info/25 flex items-center justify-center shrink-0 text-info">
                <Landmark className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs sm:text-sm font-black text-text-primary truncate">
                  {smart.ongoingPrayerData.firstLine}
                </div>
                <div className="text-xs text-info font-bold flex items-center gap-1 mt-0.5 tabular-nums flex-wrap">
                  <span>{smart.ongoingPrayerData.prayerName}،</span>
                  <span>{smart.ongoingPrayerData.prayerTimeFormatted}</span>
                  <span className="font-mono text-accent-text font-black tracking-wider mr-1">
                    {smart.ongoingPrayerData.countdownFormatted}
                  </span>
                </div>
              </div>
            </div>

            {/* Left: Interactive Actions */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => handleTestNotification('ongoing_prayer')}
                title="إرسال إشعار الصلاة الحي"
                className="min-h-9 px-2.5 py-1.5 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-secondary hover:text-info transition-colors text-xs font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                <Send className="w-3.5 h-3.5" />
                <span className="hidden sm:inline text-[11px]">تجربة</span>
              </button>
              {onNavigateToPrayerTimes && (
                <button
                  type="button"
                  onClick={onNavigateToPrayerTimes}
                  title="عرض جدول الصلاة"
                  className="min-h-9 min-w-9 p-1.5 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-secondary hover:text-text-primary transition-colors flex items-center justify-center cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* BUNDLE HEADER: هِمَّتِي */}
      <div className="pt-1 flex items-center justify-between text-xs text-text-muted font-bold px-1">
        <div className="flex items-center gap-1.5">
          <span className="text-text-primary font-black text-xs sm:text-sm">هِمَّتِي (Hemmaty)</span>
          <span className="text-[10px] text-text-muted tabular-nums">• {toArabicNumbers(3)} تنبيهات مباركة</span>
        </div>
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-1 text-[11px] text-text-secondary hover:text-text-primary cursor-pointer"
        >
          <span>{isExpanded ? 'طي الحزمة' : 'عرض الكل'}</span>
          {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* BUNDLED NOTIFICATION CARDS */}
      {isExpanded && (
        <div className="space-y-2.5">
          {/* CARD 1: ورد الاستماع (QURAN LISTENING PORTION) */}
          {smart.settings.listeningPortion.enabled && (
            <div
              id="notif-card-listening"
              className="rounded-[var(--radius-card)] bg-surface-raised border border-line p-3.5 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-surface-card border border-line text-text-primary flex items-center justify-center shrink-0 font-serif font-bold text-base select-none">
                    يُ
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] text-text-muted tabular-nums">
                      <span>{smart.listeningInfo.timeStr}</span>
                      <span className="font-bold text-text-primary">{smart.listeningInfo.title}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-text-primary font-medium mt-0.5 leading-snug">
                      {smart.listeningInfo.body}
                    </p>

                    {smart.audioError && (
                      <p className="text-[10px] text-danger mt-1">{smart.audioError}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={smart.toggleListeningAudio}
                    className={`min-h-9 flex items-center gap-1.5 px-3 py-1.5 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      smart.isAudioPlaying
                        ? 'bg-gold hover:bg-gold/90 text-white'
                        : 'bg-info hover:bg-info/90 text-white'
                    }`}
                  >
                    {smart.isAudioPlaying ? (
                      <>
                        <Pause className="w-3.5 h-3.5" />
                        <span>إيقاف</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>استماع</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTestNotification('listening')}
                    title="إرسال التنبيه"
                    className="min-h-9 min-w-9 p-1.5 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {smart.isAudioPlaying && (
                <div className="mt-3 pt-2.5 border-t border-line flex items-center justify-between text-[11px] text-info">
                  <span className="flex items-center gap-1 tabular-nums">
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>جاري تلاوة الآية {toArabicNumbers(smart.currentAudioIndex + 1)} من {toArabicNumbers(smart.listeningInfo.audioUrls.length)}</span>
                  </span>
                  <button
                    type="button"
                    onClick={smart.stopListeningAudio}
                    className="text-text-muted hover:text-text-primary underline text-[10px] cursor-pointer"
                  >
                    إنهاء المقطع
                  </button>
                </div>
              )}
            </div>
          )}

          {/* CARD 2: وردك اليومي من القرآن (QURAN READING PORTION) */}
          {smart.settings.readingPortion.enabled && (
            <div
              id="notif-card-reading"
              className="rounded-[var(--radius-card)] bg-surface-raised border border-line p-3.5 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-surface-card border border-line text-text-primary flex items-center justify-center shrink-0 font-serif font-bold text-base select-none">
                    يُ
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] text-text-muted tabular-nums">
                      <span>{smart.readingInfo.timeStr}</span>
                      <span className="font-bold text-text-primary">{smart.readingInfo.title}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-text-primary font-medium mt-0.5 leading-snug">
                      {smart.readingInfo.body}
                    </p>

                    <div className="flex items-center gap-1 text-[11px] text-gold-text mt-1 tabular-nums">
                      <Flame className="w-3.5 h-3.5" />
                      <span>{toArabicNumbers(smart.settings.readingPortion.streakDays)} أيام متواصلة من الورد اليومي</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => smart.setIsReadingModalOpen(true)}
                    className="min-h-9 flex items-center gap-1 px-3 py-1.5 rounded-[var(--radius-row)] bg-accent hover:bg-accent/90 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>قراءة</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleTestNotification('reading')}
                    title="إرسال التنبيه"
                    className="min-h-9 min-w-9 p-1.5 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* CARD 3: أذكار المساء / الصباح المقتبسة (CONTEXTUAL ADHKAR) */}
          {smart.settings.contextualAdhkar.enabled && (
            <div
              id="notif-card-adhkar"
              className="rounded-[var(--radius-card)] bg-surface-raised border border-line p-3.5 transition-colors"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-surface-card border border-line text-text-primary flex items-center justify-center shrink-0 font-serif font-bold text-base select-none">
                    يُ
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-[11px] text-text-muted tabular-nums">
                      <span>{smart.eveningAdhkarInfo.timeStr}</span>
                      <span className="font-bold text-text-primary">{smart.eveningAdhkarInfo.title}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-text-primary font-medium mt-0.5 leading-snug">
                      {smart.eveningAdhkarInfo.body}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {onNavigateToAdhkar && (
                    <button
                      type="button"
                      onClick={() => onNavigateToAdhkar('evening')}
                      className="min-h-9 flex items-center gap-1 px-3 py-1.5 rounded-[var(--radius-row)] bg-gold hover:bg-gold/90 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>ترديد</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleTestNotification('adhkar')}
                    title="إرسال التنبيه"
                    className="min-h-9 min-w-9 p-1.5 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-secondary hover:text-text-primary flex items-center justify-center cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODALS */}
      <QuranReadingModal
        isOpen={smart.isReadingModalOpen}
        onClose={() => smart.setIsReadingModalOpen(false)}
        readingInfo={smart.readingInfo}
        onComplete={smart.completeReadingPortion}
        streakDays={smart.settings.readingPortion.streakDays}
      />
    </div>
  );
};
