/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  Volume2,
  Activity,
  ChevronLeft,
  Bell,
  HardDriveDownload,
  Sliders,
  Music2,
  Sunrise,
  Sun,
} from 'lucide-react';
import { AppSettings, PrayerName } from '../../types';
import { DEFAULT_APP_SETTINGS } from '../../config/defaultSettings';
import { AppModalVariant } from '../shared/AppModal';
import { AdhanAudioPlaybar } from './adhan/AdhanAudioPlaybar';
import { OfflineStorageCard } from './adhan/OfflineStorageCard';
import { IndividualPrayerToggles } from './adhan/IndividualPrayerToggles';
import { BackgroundAthansCard } from './adhan/BackgroundAthansCard';
import { AdhanVolumeControls } from './adhan/AdhanVolumeControls';
import { MuezzinSelectionSection } from './adhan/MuezzinSelectionSection';
import { CustomAudioManager } from './adhan/CustomAudioManager';
import { useAdhanAudioLogic } from './adhan/useAdhanAudioLogic';
import { DEFAULT_MUEZZIN_FAJR, DEFAULT_MUEZZIN_GENERAL } from '../../utils/muezzinResolver';
import { toArabicNumbers } from '../../utils/hijri';
import {
  EmptyFilteredGroupNotice,
  SettingExpandableCard,
  SettingGroupToolbar,
} from './ui/SettingExpandableCard';
import { useSettingsCardExtras } from './SettingsContext';
import {
  areAllCardsExpanded,
  createInitialExpandedState,
  setAllExpandedCards,
  toggleExpandedCard,
} from './settingsCardState';

interface AdhanSettingsTabProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  fajrMuezzin: string;
  setFajrMuezzin: React.Dispatch<React.SetStateAction<string>>;
  generalMuezzin: string;
  setGeneralMuezzin: React.Dispatch<React.SetStateAction<string>>;
  audioVolume: number;
  setAudioVolume: React.Dispatch<React.SetStateAction<number>>;
  autoPlayAthan: boolean;
  setAutoPlayAthan: React.Dispatch<React.SetStateAction<boolean>>;
  setAppModal: React.Dispatch<React.SetStateAction<{ message: string; variant: AppModalVariant } | null>>;
  embedded?: boolean;
}

const ADHAN_KEYS = [
  'autoPlay',
  'prayerToggles',
  'fajrMuezzin',
  'generalMuezzin',
  'background',
  'offlineStorage',
  'customAudio',
] as const;

export default function AdhanSettingsTab({
  settings,
  setSettings,
  fajrMuezzin,
  setFajrMuezzin,
  generalMuezzin,
  setGeneralMuezzin,
  audioVolume,
  setAudioVolume,
  autoPlayAthan,
  setAutoPlayAthan,
  setAppModal,
  embedded = false,
}: AdhanSettingsTabProps) {
  const [expanded, setExpanded] = useState(() => createInitialExpandedState(ADHAN_KEYS));
  const extras = useSettingsCardExtras();
  const [showArchiveFajr, setShowArchiveFajr] = useState(false);

  useEffect(() => {
    if (!extras.focusTarget) return;
    if ((ADHAN_KEYS as readonly string[]).includes(extras.focusTarget.cardKey)) {
      setExpanded((prev) => ({ ...prev, [extras.focusTarget!.cardKey]: true }));
    }
  }, [extras.focusTarget?.nonce, extras.focusTarget?.cardKey]);

  const handleResetAdhan = () => {
    setAutoPlayAthan(true);
    setAudioVolume(0.8);
    setFajrMuezzin(DEFAULT_MUEZZIN_FAJR);
    setGeneralMuezzin(DEFAULT_MUEZZIN_GENERAL);
    setSettings((prev) => ({
      ...prev,
      adhanEnabled: { ...DEFAULT_APP_SETTINGS.adhanEnabled },
    }));
  };
  const [showArchiveGeneral, setShowArchiveGeneral] = useState(false);
  const [fajrSearch, setFajrSearch] = useState('');
  const [generalSearch, setGeneralSearch] = useState('');

  const {
    muezzins,
    customMuezzins,
    refreshCustomAudios,
    playingAudio,
    audioIsPlaying,
    audioCurrentTime,
    audioDuration,
    playbackSpeed,
    audioError,
    audioSuccessMessage,
    downloadedTrackIds,
    downloadingId,
    storageStats,
    isBulkDownloading,
    bulkProgress,
    togglePlayAudio,
    handleSkip,
    handleSeek,
    handleSpeedChange,
    handleStopAudio,
    handleDownloadTrack,
    handleDeleteDownloadedTrack,
    handleBatchDownloadDefaults,
  } = useAdhanAudioLogic({ audioVolume });

  const handleToggleAdhan = (prayer: PrayerName) => {
    setSettings((prev) => ({
      ...prev,
      adhanEnabled: {
        ...prev.adhanEnabled,
        [prayer]: !prev.adhanEnabled[prayer],
      },
    }));
  };

  const handleOpenCanonicalDiagnostics = () => {
    window.dispatchEvent(new CustomEvent('change-main-tab', { detail: { tab: 'diagnostics' } }));
  };

  const allExpanded = areAllCardsExpanded(expanded, ADHAN_KEYS);
  const enabledPrayersCount = Object.values(settings.adhanEnabled || {}).filter(Boolean).length;

  const shortMuezzinName = (id: string) => {
    const match = muezzins.find((m) => m.id === id);
    if (!match) return 'المؤذن الافتراضي';
    return match.name.split('—')[0].split('-')[0].trim();
  };

  return (
    <div className="space-y-3" dir="rtl">
      {!embedded ? (
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
              <Volume2 className="w-4.5 h-4.5 text-accent-text" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-text-primary">إصدار الأذان وأصوات المؤذنين</h2>
              <p className="text-xs text-text-muted font-medium">اضغط على أي بطاقة لعرض التفاصيل والتحكم</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleOpenCanonicalDiagnostics}
            className="min-h-10 px-3 py-1.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary hover:border-accent/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 whitespace-nowrap"
            title="فتح صفحة تشخيص الأذان الشاملة"
          >
            <Activity className="w-3.5 h-3.5 text-accent-text" />
            <span>تشخيص الأذان الشامل</span>
            <ChevronLeft className="w-3.5 h-3.5 text-text-muted" />
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 px-1">
          <span className="text-xs font-bold text-text-muted">اضغط على أي بطاقة للتفاصيل، أو بدّل المفتاح مباشرة</span>
          <button
            type="button"
            onClick={handleOpenCanonicalDiagnostics}
            className="min-h-9 px-2.5 py-1 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-secondary hover:text-text-primary hover:border-accent/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shrink-0 whitespace-nowrap"
            title="فتح صفحة تشخيص الأذان الشاملة"
          >
            <Activity className="w-3.5 h-3.5 text-accent-text" />
            <span>تشخيص الأذان</span>
            <ChevronLeft className="w-3.5 h-3.5 text-text-muted" />
          </button>
        </div>
      )}

      {/* Interactive Audio Player / Scrubber */}
      {playingAudio && (
        <AdhanAudioPlaybar
          playingAudio={playingAudio}
          audioIsPlaying={audioIsPlaying}
          audioCurrentTime={audioCurrentTime}
          audioDuration={audioDuration}
          playbackSpeed={playbackSpeed}
          audioError={audioError}
          audioSuccessMessage={audioSuccessMessage}
          onStopAudio={handleStopAudio}
          onTogglePlay={togglePlayAudio}
          onSkip={handleSkip}
          onSeek={handleSeek}
          onSpeedChange={handleSpeedChange}
        />
      )}

      <SettingGroupToolbar
        title="إعدادات الأذان والصوت"
        countLabel={`${toArabicNumbers(ADHAN_KEYS.length)} إعدادات`}
        allExpanded={allExpanded}
        onToggleAll={() => setExpanded(setAllExpandedCards(ADHAN_KEYS, !allExpanded))}
        showEnabledFilter
        onResetSection={handleResetAdhan}
      />

      <div className="space-y-2.5">
        {extras.enabledOnly && !autoPlayAthan && (
          <EmptyFilteredGroupNotice onShowAll={() => extras.setEnabledOnly(false)} />
        )}

        {/* 1. Auto Play & Volume */}
        <SettingExpandableCard
          title="الأذان التلقائي ومستوى الصوت"
          settingId="adhan:autoPlay"
          valueLabel={`${autoPlayAthan ? 'تلقائي' : 'صامت'} · الصوت ${toArabicNumbers(Math.round(audioVolume * 100))}%`}
          icon={Volume2}
          checked={autoPlayAthan}
          onToggle={setAutoPlayAthan}
          toggleAriaLabel="الأذان التلقائي فور دخول الوقت"
          expanded={expanded.autoPlay}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'autoPlay'))}
          description="تشغيل صوت الأذان تلقائياً عند دخول وقت الصلاة مع إمكانية ضبط شدة الصوت بما يناسب بيئتك."
        >
          <div className="space-y-3">
            <AdhanVolumeControls
              audioVolume={audioVolume}
              setAudioVolume={setAudioVolume}
              autoPlayAthan={autoPlayAthan}
              setAutoPlayAthan={setAutoPlayAthan}
              hideAutoPlayToggle
            />
          </div>
        </SettingExpandableCard>

        {/* 2. Individual Prayer Toggles */}
        <SettingExpandableCard
          title="تفعيل الأذان لكل صلاة على حدة"
          settingId="adhan:prayerToggles"
          valueLabel={`${toArabicNumbers(enabledPrayersCount)} من ٦ أوقات مفعّلة`}
          icon={Sliders}
          expanded={expanded.prayerToggles}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'prayerToggles'))}
          description="يمكنك كتم الأذان لبعض الفرائض وتشغيلها لفرائض أخرى (مثلاً: تفعيله للفجر والمغرب فقط)."
        >
          <IndividualPrayerToggles
            settings={settings}
            onToggleAdhan={handleToggleAdhan}
            embedded
          />
        </SettingExpandableCard>

        {/* 3. Fajr Muezzin */}
        <SettingExpandableCard
          title="مؤذن أذان الفجر (التثويب)"
          settingId="adhan:fajrMuezzin"
          valueLabel={shortMuezzinName(fajrMuezzin)}
          icon={Sunrise}
          iconClassName="bg-gold/10 text-gold-text border-gold/25"
          expanded={expanded.fajrMuezzin}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'fajrMuezzin'))}
          description="اختر صوت مؤذن صلاة الفجر (مع عبارة الصلاة خير من النوم) واستمع إليه قبل الاعتماد."
        >
          {(() => {
            const fajrDefaults = muezzins
              .filter((m) => m.isFajr && (!m.id.startsWith('archive_') || m.id === DEFAULT_MUEZZIN_FAJR))
              .sort((a, b) => (a.id === DEFAULT_MUEZZIN_FAJR ? -1 : b.id === DEFAULT_MUEZZIN_FAJR ? 1 : 0));
            const fajrArchiveAll = muezzins.filter(
              (m) => m.isFajr && m.id.startsWith('archive_') && m.id !== DEFAULT_MUEZZIN_FAJR
            );
            const fajrArchiveFiltered = fajrArchiveAll.filter((m) =>
              m.name.toLowerCase().includes(fajrSearch.toLowerCase())
            );

            return (
              <MuezzinSelectionSection
                label="قائمة مؤذني الفجر"
                defaultMuezzinsList={fajrDefaults}
                archiveMuezzinsList={fajrArchiveFiltered}
                selectedMuezzinId={fajrMuezzin}
                onSelectMuezzin={setFajrMuezzin}
                showArchive={showArchiveFajr}
                onToggleArchive={() => setShowArchiveFajr(!showArchiveFajr)}
                archiveTitleOpen="إخفاء أصوات أذان الفجر الإضافية"
                archiveTitleClosed={`عرض أصوات أذان الفجر الإضافية (${toArabicNumbers(fajrArchiveAll.length)} صوتاً من المكتبة الشاملة)`}
                searchPlaceholder="البحث عن مؤذن للفجر..."
                searchValue={fajrSearch}
                onSearchChange={setFajrSearch}
                downloadedTrackIds={downloadedTrackIds}
                downloadingId={downloadingId}
                playingAudioId={playingAudio?.id || null}
                audioIsPlaying={audioIsPlaying}
                onDownloadTrack={handleDownloadTrack}
                onDeleteDownloadedTrack={handleDeleteDownloadedTrack}
                onTogglePlayAudio={togglePlayAudio}
              />
            );
          })()}
        </SettingExpandableCard>

        {/* 4. General Muezzin */}
        <SettingExpandableCard
          title="مؤذن بقية الصلوات"
          settingId="adhan:generalMuezzin"
          valueLabel={shortMuezzinName(generalMuezzin)}
          icon={Sun}
          expanded={expanded.generalMuezzin}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'generalMuezzin'))}
          description="اختر صوت المؤذن لصلوات الظهر والعصر والمغرب والعشاء مع معاينة صوتية فورية."
        >
          {(() => {
            const generalDefaults = muezzins
              .filter((m) => !m.isFajr && (!m.id.startsWith('archive_') || m.id === DEFAULT_MUEZZIN_GENERAL))
              .sort((a, b) => (a.id === DEFAULT_MUEZZIN_GENERAL ? -1 : b.id === DEFAULT_MUEZZIN_GENERAL ? 1 : 0));
            const generalArchiveAll = muezzins.filter(
              (m) => !m.isFajr && m.id.startsWith('archive_') && m.id !== DEFAULT_MUEZZIN_GENERAL
            );
            const generalArchiveFiltered = generalArchiveAll.filter((m) =>
              m.name.toLowerCase().includes(generalSearch.toLowerCase())
            );

            return (
              <MuezzinSelectionSection
                label="قائمة المؤذنين (المساجد الشهيرة)"
                defaultMuezzinsList={generalDefaults}
                archiveMuezzinsList={generalArchiveFiltered}
                selectedMuezzinId={generalMuezzin}
                onSelectMuezzin={setGeneralMuezzin}
                showArchive={showArchiveGeneral}
                onToggleArchive={() => setShowArchiveGeneral(!showArchiveGeneral)}
                archiveTitleOpen="إخفاء أصوات الصلوات الإضافية"
                archiveTitleClosed={`عرض أصوات الصلوات الإضافية (${toArabicNumbers(generalArchiveAll.length)} صوتاً من المكتبة الشاملة)`}
                searchPlaceholder="البحث عن مؤذن..."
                searchValue={generalSearch}
                onSearchChange={setGeneralSearch}
                downloadedTrackIds={downloadedTrackIds}
                downloadingId={downloadingId}
                playingAudioId={playingAudio?.id || null}
                audioIsPlaying={audioIsPlaying}
                onDownloadTrack={handleDownloadTrack}
                onDeleteDownloadedTrack={handleDeleteDownloadedTrack}
                onTogglePlayAudio={togglePlayAudio}
              />
            );
          })()}
        </SettingExpandableCard>

        {/* 5. Background Athans & Lock-Screen */}
        <SettingExpandableCard
          title="تنبيهات الخلفية وشاشة القفل"
          settingId="adhan:background"
          valueLabel="أذونات الظهور والبطارية ومعاينة الشاشة"
          icon={Bell}
          iconClassName="bg-info/10 text-info border-info/25"
          expanded={expanded.background}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'background'))}
          description="تحضير مواقيت ٣٠ يوماً آلياً وضبط إذن الإشعارات، شاشة الأذان على القفل، ودليل استقرار البطارية."
        >
          <BackgroundAthansCard setAppModal={setAppModal} />
        </SettingExpandableCard>

        {/* 6. Offline Storage */}
        <SettingExpandableCard
          title="التخزين المحلي للأذان (أوفلاين)"
          settingId="adhan:offlineStorage"
          valueLabel={`${toArabicNumbers(storageStats.count)} أصوات محفوظة · ${toArabicNumbers(storageStats.totalMB)} م.ب`}
          icon={HardDriveDownload}
          expanded={expanded.offlineStorage}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'offlineStorage'))}
          description="حفظ أصوات الأذان على جهازك للعمل دائماً بدون اتصال بالإنترنت."
        >
          <OfflineStorageCard
            storageStats={storageStats}
            isBulkDownloading={isBulkDownloading}
            bulkProgress={bulkProgress}
            onBatchDownloadDefaults={handleBatchDownloadDefaults}
          />
        </SettingExpandableCard>

        {/* 7. Custom Audio Uploads */}
        <SettingExpandableCard
          title="إضافة صوت مؤذن أو ذكر خاص"
          settingId="adhan:customAudio"
          valueLabel={
            customMuezzins.length > 0
              ? `${toArabicNumbers(customMuezzins.length)} أصوات مضافة`
              : 'ارفع ملفاً أو رابطاً مباشراً'
          }
          icon={Music2}
          expanded={expanded.customAudio}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'customAudio'))}
          description="أضف تسجيلك المفضل بصيغة MP3 أو M4A أو عبر رابط مباشر لاستخدامه في الأذان والمنبهات."
        >
          <CustomAudioManager
            customMuezzins={customMuezzins}
            playingAudioId={playingAudio?.id || null}
            audioIsPlaying={audioIsPlaying}
            selectedFajrId={fajrMuezzin}
            selectedGeneralId={generalMuezzin}
            onSelectFajr={setFajrMuezzin}
            onSelectGeneral={setGeneralMuezzin}
            onTogglePlay={togglePlayAudio}
            onAudiosChanged={() => refreshCustomAudios()}
            compact
          />
        </SettingExpandableCard>
      </div>
    </div>
  );
}
