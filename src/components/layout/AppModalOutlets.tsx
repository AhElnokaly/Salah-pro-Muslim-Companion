import React, { Suspense, RefObject } from 'react';
import { Capacitor } from '@capacitor/core';
import { safeRemoveItem, safeSetItem } from '../../utils/storage';
import { safeLazy } from '../../utils/safeLazy';
import { TabId, SettingsSubTabId, AppSettings, AlarmConfig } from '../../types';
import { stopSpiritualSound } from '../../utils/spiritualAudio';
import { getRingCoordinatorEnabled, stopNativeCustomAlarm } from '../../services/athanAlarmPlugin';
import { scheduleSalahSubtabEvent } from '../weeklyProgressNavigation';
import { getDestinationForAlarmId } from '../../domain/notifications/systemAlarmTargetTab';

export async function dismissCustomAlarmPlayback(
  alarm: Pick<AlarmConfig, 'id' | 'snoozeOf'>,
  globalAudioRef: RefObject<HTMLAudioElement | null>,
  deps: {
    stopSpiritualSoundImpl?: typeof stopSpiritualSound;
    getRingCoordinatorEnabledImpl?: typeof getRingCoordinatorEnabled;
    stopNativeCustomAlarmImpl?: typeof stopNativeCustomAlarm;
  } = {}
): Promise<void> {
  const {
    stopSpiritualSoundImpl = stopSpiritualSound,
    getRingCoordinatorEnabledImpl = getRingCoordinatorEnabled,
    stopNativeCustomAlarmImpl = stopNativeCustomAlarm,
  } = deps;

  stopSpiritualSoundImpl(globalAudioRef);

  if (!Capacitor.isNativePlatform()) {
    return;
  }

  try {
    const enabled = await getRingCoordinatorEnabledImpl();
    if (!enabled) {
      return;
    }
    await stopNativeCustomAlarmImpl({
      alarmId: alarm.id,
      snoozeOf: alarm.snoozeOf,
    });
  } catch {
    // Non-fatal: reading flag or stopping native custom alarm must not block Snooze/Stop UI
  }
}

// Lazy Loaded Modal Dialogs
const PwaInstallModal = safeLazy(() => import('../PwaInstallModal').then(m => ({ default: m.PwaInstallModal })));
const SpiritualPortalModal = safeLazy(() => import('../SpiritualPortalModal').then(m => ({ default: m.SpiritualPortalModal })));
const CustomAlarmOverlay = safeLazy(() => import('../CustomAlarmOverlay').then(m => ({ default: m.CustomAlarmOverlay })));
const FeatureTourModal = safeLazy(() => import('../FeatureTourModal'));
const PostOnboardingWelcomeModal = safeLazy(() => import('../PostOnboardingWelcomeModal'));
const SpiritualSearchModal = safeLazy(() => import('../SpiritualSearchModal'));
const VersionInfoModal = safeLazy(() => import('../VersionInfoModal'));
const AthanDiagnosticsModal = safeLazy(() => import('../AthanDiagnosticsModal').then(m => ({ default: m.AthanDiagnosticsModal })));
const QuickHijriAdjustModal = safeLazy(() => import('../QuickHijriAdjustModal'));
const BatteryOptimizationModal = safeLazy(() => import('../BatteryOptimizationModal'));

export interface AppModalOutletsProps {
  showPwaInstallGuide: boolean;
  setShowPwaInstallGuide: (show: boolean) => void;
  showManualSteps: boolean;
  setShowManualSteps: (show: boolean) => void;
  handleDirectInstallInsideModal: (setToast: (msg: string | null) => void) => void;
  showSpiritualModal: boolean;
  setShowSpiritualModal: (show: boolean) => void;
  activeRingingAlarm: AlarmConfig | null;
  setActiveRingingAlarm: (alarm: AlarmConfig | null) => void;
  setCustomAlarms: React.Dispatch<React.SetStateAction<AlarmConfig[]>>;
  globalAudioRef: RefObject<HTMLAudioElement | null>;
  isTourModalOpen: boolean;
  setIsTourModalOpen: (open: boolean) => void;
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  showWelcomeModal: boolean;
  setShowWelcomeModal: (show: boolean) => void;
  isSpiritualSearchOpen: boolean;
  setIsSpiritualSearchOpen: (open: boolean) => void;
  isVersionModalOpen: boolean;
  setIsVersionModalOpen: (open: boolean) => void;
  setActiveTab: (tab: TabId) => void;
  setActiveSettingsSubTab: (subTab: SettingsSubTabId) => void;
  setToastMessage: (msg: string | null) => void;
  isDiagnosticsModalOpen?: boolean;
  setIsDiagnosticsModalOpen?: (open: boolean) => void;
  showHijriAdjustModal?: boolean;
  setShowHijriAdjustModal?: (open: boolean) => void;
  showBatteryModal?: boolean;
  setShowBatteryModal?: (open: boolean) => void;
  now?: Date;
}

export const AppModalOutlets: React.FC<AppModalOutletsProps> = ({
  showPwaInstallGuide,
  setShowPwaInstallGuide,
  showManualSteps,
  setShowManualSteps,
  handleDirectInstallInsideModal,
  showSpiritualModal,
  setShowSpiritualModal,
  activeRingingAlarm,
  setActiveRingingAlarm,
  setCustomAlarms,
  globalAudioRef,
  isTourModalOpen,
  setIsTourModalOpen,
  settings,
  setSettings,
  showWelcomeModal,
  setShowWelcomeModal,
  isSpiritualSearchOpen,
  setIsSpiritualSearchOpen,
  isVersionModalOpen,
  setIsVersionModalOpen,
  setActiveTab,
  setActiveSettingsSubTab,
  setToastMessage,
  isDiagnosticsModalOpen,
  setIsDiagnosticsModalOpen,
  showHijriAdjustModal = false,
  setShowHijriAdjustModal,
  showBatteryModal = false,
  setShowBatteryModal,
  now,
}) => {
  return (
    <Suspense fallback={null}>
      {/* PWA Installation Guide Modal */}
      {showPwaInstallGuide && (
        <PwaInstallModal
          isOpen={showPwaInstallGuide}
          onClose={() => setShowPwaInstallGuide(false)}
          showManualSteps={showManualSteps}
          setShowManualSteps={setShowManualSteps}
          onDirectInstall={() => handleDirectInstallInsideModal(setToastMessage)}
        />
      )}

      {/* بوابة النفحات الإيمانية */}
      {showSpiritualModal && (
        <SpiritualPortalModal
          isOpen={showSpiritualModal}
          onClose={() => setShowSpiritualModal(false)}
          setToastMessage={setToastMessage}
        />
      )}

      {/* Global Custom Alarm Ringing Modal */}
      {activeRingingAlarm && (() => {
        const destination = getDestinationForAlarmId(activeRingingAlarm.snoozeOf || activeRingingAlarm.id);
        return (
        <CustomAlarmOverlay
          activeRingingAlarm={activeRingingAlarm}
          destinationLabel={destination?.actionLabel}
          onOpenDestination={destination ? () => {
            void dismissCustomAlarmPlayback(activeRingingAlarm, globalAudioRef);
            setActiveRingingAlarm(null);
            setActiveTab(destination.tab);
          } : undefined}
          onSnooze={() => {
            void dismissCustomAlarmPlayback(activeRingingAlarm, globalAudioRef);
            const now = new Date();
            const targetDate = new Date(now.getTime() + 5 * 60 * 1000);
            const snoozeHours = targetDate.getHours().toString().padStart(2, '0');
            const snoozeMins = targetDate.getMinutes().toString().padStart(2, '0');
            const snoozeTime = `${snoozeHours}:${snoozeMins}`;
            const snoozeDay = targetDate.getDay();
            const fireYear = targetDate.getFullYear();
            const fireMonth = (targetDate.getMonth() + 1).toString().padStart(2, '0');
            const fireDayStr = targetDate.getDate().toString().padStart(2, '0');
            const fireDate = `${fireYear}-${fireMonth}-${fireDayStr}`; // 'YYYY-MM-DD'

            // Clean title of any previous (غفوة) tag
            const rawTitle = activeRingingAlarm.title || 'منبه';
            const cleanTitle = rawTitle.replace(/\s*\(غفوة\)/g, '').trim();

            // The original alarm ID: if activeRingingAlarm was already a snooze, track its original ID
            const originalId = activeRingingAlarm.snoozeOf || activeRingingAlarm.id;

            // Create a strictly FIXED-TIME one-shot alarm without relative prayer fields
            const snoozedAlarm: AlarmConfig = {
              id: `snooze_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
              title: `${cleanTitle} (غفوة)`,
              type: 'fixed',
              time: snoozeTime,
              days: [snoozeDay],
              enabled: true,
              soundType: activeRingingAlarm.soundType || 'reminder',
              notifyMode: activeRingingAlarm.notifyMode || 'both',
              autoKhushu: activeRingingAlarm.autoKhushu,
              khushuDurationMinutes: activeRingingAlarm.khushuDurationMinutes,
              oneShot: true,
              snoozeOf: originalId,
              fireDate: fireDate,
            };

            setCustomAlarms((prev: AlarmConfig[]) => {
              // onSnooze must NOT remove or rename the original alarm.
              // Only remove an older snooze of the SAME original (snoozeOf === originalId or previous active snooze).
              const filtered = prev.filter(a => {
                if (a.snoozeOf && a.snoozeOf === originalId) return false;
                if (a.id.startsWith('snooze_') && (a.id === activeRingingAlarm.id || a.snoozeOf === originalId)) return false;
                return true;
              });
              const nextAlarms = [...filtered, snoozedAlarm];
              safeSetItem('salah_custom_alarms', JSON.stringify(nextAlarms));
              window.dispatchEvent(new CustomEvent('custom-alarms-changed', { detail: nextAlarms }));
              return nextAlarms;
            });

            setActiveRingingAlarm(null);
            setToastMessage("تم تأجيل المنبه لمدة ٥ دقائق");
          }}
          onStop={() => {
            void dismissCustomAlarmPlayback(activeRingingAlarm, globalAudioRef);
            if (activeRingingAlarm.oneShot || activeRingingAlarm.snoozeOf || activeRingingAlarm.id.startsWith('snooze_')) {
              setCustomAlarms((prev: AlarmConfig[]) => {
                const nextAlarms = prev.filter(a => a.id !== activeRingingAlarm.id);
                safeSetItem('salah_custom_alarms', JSON.stringify(nextAlarms));
                window.dispatchEvent(new CustomEvent('custom-alarms-changed', { detail: nextAlarms }));
                return nextAlarms;
              });
            }
            setActiveRingingAlarm(null);
          }}
        />
        );
      })()}

      {/* Feature Tour Guide Modal */}
      {isTourModalOpen && (
        <FeatureTourModal
          isOpen={isTourModalOpen}
          onClose={() => setIsTourModalOpen(false)}
          onSelectTab={(tab, subTab) => {
            const resolvedTab = (tab === 'more' ? 'settings' : tab) as TabId;
            setActiveTab(resolvedTab);
            if (subTab && resolvedTab === 'settings') {
              setActiveSettingsSubTab(subTab as SettingsSubTabId);
            } else if (subTab && resolvedTab === 'salah') {
              scheduleSalahSubtabEvent(subTab);
            }
          }}
        />
      )}

      {/* Post Onboarding Welcome Modal */}
      {showWelcomeModal && (
        <PostOnboardingWelcomeModal
          isOpen={showWelcomeModal}
          onStartTour={() => {
            safeRemoveItem('salah_show_post_onboarding_welcome');
            setShowWelcomeModal(false);
            setIsTourModalOpen(true);
          }}
          onExploreOnOwn={() => {
            safeRemoveItem('salah_show_post_onboarding_welcome');
            setShowWelcomeModal(false);
          }}
        />
      )}

      {/* Spiritual Search Modal (Unified Search across Quran, Adhkar, Prayers & Events) */}
      {isSpiritualSearchOpen && (
        <SpiritualSearchModal
          isOpen={isSpiritualSearchOpen}
          onClose={() => setIsSpiritualSearchOpen(false)}
          setActiveTab={setActiveTab}
          setToastMessage={setToastMessage}
        />
      )}

      {/* Version Information & Changelog Modal */}
      {isVersionModalOpen && (
        <VersionInfoModal
          isOpen={isVersionModalOpen}
          onClose={() => setIsVersionModalOpen(false)}
        />
      )}

      {/* Athan & Alarms Diagnostics Modal */}
      {isDiagnosticsModalOpen && setIsDiagnosticsModalOpen && (
        <AthanDiagnosticsModal
          isOpen={isDiagnosticsModalOpen}
          onClose={() => setIsDiagnosticsModalOpen(false)}
          setToastMessage={setToastMessage}
          onOpenFullDiagnostics={() => {
            setIsDiagnosticsModalOpen(false);
            setActiveTab('diagnostics');
          }}
        />
      )}

      {/* Global Quick Hijri Date Adjust Modal */}
      {showHijriAdjustModal && setShowHijriAdjustModal && (
        <QuickHijriAdjustModal
          isOpen={showHijriAdjustModal}
          onClose={() => setShowHijriAdjustModal(false)}
          settings={settings}
          setSettings={setSettings}
          now={now}
          setActiveTab={setActiveTab}
        />
      )}

      {/* Global Battery Optimization Guide Modal */}
      {showBatteryModal && setShowBatteryModal && (
        <BatteryOptimizationModal
          isOpen={showBatteryModal}
          onClose={() => setShowBatteryModal(false)}
        />
      )}
    </Suspense>
  );
};
