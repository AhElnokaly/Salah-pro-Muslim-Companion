/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Volume2, Activity, ChevronLeft } from 'lucide-react';
import { AppSettings, PrayerName } from '../../types';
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
  const [showArchiveFajr, setShowArchiveFajr] = useState(false);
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

  return (
    <div className="space-y-4" dir="rtl">
      {!embedded ? (
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
              <Volume2 className="w-4.5 h-4.5 text-accent-text" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-text-primary">إصدار الأذان وأصوات المؤذنين</h2>
              <p className="text-xs text-text-muted font-medium">اختيار المؤذن، التخزين المحلي، وتنبيهات الخلفية</p>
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
          <span className="text-xs font-bold text-text-muted">اختيار المؤذن، التخزين المحلي، وتنبيهات الخلفية</span>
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

      {/* Unified Muezzins Selection with Play Test Controls */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h3 className="text-sm font-black text-text-primary">المؤذنون الافتراضيون</h3>
          <span className="text-[11px] text-text-muted font-bold">معاينة الصوت فورية</span>
        </div>

        {/* Offline Storage Dashboard & Batch Download */}
        <OfflineStorageCard
          storageStats={storageStats}
          isBulkDownloading={isBulkDownloading}
          bulkProgress={bulkProgress}
          onBatchDownloadDefaults={handleBatchDownloadDefaults}
        />

        {/* Volume and Auto Play Controls */}
        <AdhanVolumeControls
          audioVolume={audioVolume}
          setAudioVolume={setAudioVolume}
          autoPlayAthan={autoPlayAthan}
          setAutoPlayAthan={setAutoPlayAthan}
        />

        {/* Reliable Background Athans Control & Privacy Badge */}
        <BackgroundAthansCard setAppModal={setAppModal} />

        {/* Custom User-Uploaded Muezzin / Dhikr Audio */}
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
        />

        {/* Default Fajr Muezzin */}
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
              label="صوت أذان الفجر (الخاص بالتثويب)"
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

        {/* Default General Muezzin */}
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
              label="صوت بقية الصلوات (المساجد الشهيرة)"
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
      </div>

      {/* Individual Prayer Notification Toggles */}
      <IndividualPrayerToggles
        settings={settings}
        onToggleAdhan={handleToggleAdhan}
      />
    </div>
  );
}
