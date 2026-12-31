/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  Search,
  X,
  Pin,
  ChevronLeft,
  Plane,
  VolumeX,
  MoonStar,
  RotateCcw,
} from 'lucide-react';
import {
  MAX_PINNED_SETTINGS,
  SETTINGS_PRESETS,
  SettingDirectoryEntry,
  SettingsPresetId,
  resolvePinnedEntries,
  searchSettingsDirectory,
} from './settingsDirectory';
import { toArabicNumbers } from '../../utils/hijri';

const PRESET_ICONS: Record<SettingsPresetId, React.ElementType> = {
  quiet: VolumeX,
  travel: Plane,
  ramadan: MoonStar,
};

const PRESET_STYLES: Record<SettingsPresetId, { active: string; idle: string; icon: string }> = {
  quiet: {
    active: 'bg-indigo-600/12 border-indigo-500/50 text-indigo-700 dark:text-indigo-300',
    idle: 'bg-surface-card border-line hover:border-indigo-500/40 text-text-primary',
    icon: 'bg-indigo-500/12 text-indigo-700 dark:text-indigo-300 border-indigo-500/25',
  },
  travel: {
    active: 'bg-sky-600/12 border-sky-500/50 text-sky-700 dark:text-sky-300',
    idle: 'bg-surface-card border-line hover:border-sky-500/40 text-text-primary',
    icon: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/25',
  },
  ramadan: {
    active: 'bg-gold/15 border-gold/50 text-gold-text',
    idle: 'bg-surface-card border-line hover:border-gold/45 text-text-primary',
    icon: 'bg-gold/12 text-gold-text border-gold/25',
  },
};

interface SettingsSearchBarProps {
  query: string;
  onQueryChange: (next: string) => void;
  onSelectEntry: (entry: SettingDirectoryEntry) => void;
}

export const SettingsSearchBar: React.FC<SettingsSearchBarProps> = ({
  query,
  onQueryChange,
  onSelectEntry,
}) => {
  const results = query.trim() ? searchSettingsDirectory(query) : [];

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <Search
          className="w-4 h-4 text-text-muted absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          id="settings-global-search-input"
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="ابحث في الإعدادات (الفجر، هجري، هدوء...)"
          aria-label="البحث في جميع الإعدادات"
          className="w-full min-h-11 bg-surface-card border border-line text-text-primary placeholder:text-text-muted rounded-[var(--radius-card)] ps-10 pe-10 py-2.5 text-xs font-bold outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent/40 transition-colors"
        />
        {query && (
          <button
            type="button"
            onClick={() => onQueryChange('')}
            aria-label="مسح البحث"
            className="w-7 h-7 rounded-full flex items-center justify-center text-text-muted hover:text-text-primary hover:bg-surface-raised absolute end-2.5 top-1/2 -translate-y-1/2 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      {query.trim() && (
        <div
          className="rounded-[var(--radius-card)] bg-surface-card border border-line divide-y divide-line overflow-hidden shadow-xs"
          aria-label="نتائج البحث في الإعدادات"
        >
          {results.length === 0 ? (
            <div className="p-4 text-center space-y-1">
              <p className="text-xs font-black text-text-primary">لا توجد نتائج مطابقة لـ «{query.trim()}»</p>
              <p className="text-[11px] font-medium text-text-muted">جرّب كلمات مثل: الأذان، مؤذن، القبلة، الساعة، نسخ.</p>
            </div>
          ) : (
            results.slice(0, 8).map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onSelectEntry(entry)}
                className="w-full min-h-12 px-3.5 py-2.5 flex items-center justify-between gap-3 text-right hover:bg-surface-raised transition-colors cursor-pointer"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="text-xs font-black text-text-primary truncate">{entry.title}</div>
                  <div className="text-[11px] font-medium text-text-muted truncate">
                    {entry.sectionLabel} · {entry.summary}
                  </div>
                </div>
                <ChevronLeft className="w-4 h-4 text-accent-text shrink-0" aria-hidden="true" />
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};

interface PinnedFavoritesSectionProps {
  pinnedIds: readonly string[];
  onSelectEntry: (entry: SettingDirectoryEntry) => void;
  onUnpin: (id: string) => void;
  pinNotice?: string | null;
}

export const PinnedFavoritesSection: React.FC<PinnedFavoritesSectionProps> = ({
  pinnedIds,
  onSelectEntry,
  onUnpin,
  pinNotice,
}) => {
  const entries = resolvePinnedEntries(pinnedIds);

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs sm:text-sm font-black text-text-primary flex items-center gap-1.5">
          <Pin className="w-4 h-4 text-gold-text shrink-0" aria-hidden="true" />
          <span>المفضلة المثبتة</span>
        </h3>
        <span className="text-[11px] font-bold text-text-muted tabular-nums">
          {toArabicNumbers(entries.length)}/{toArabicNumbers(MAX_PINNED_SETTINGS)}
        </span>
      </div>

      {pinNotice && (
        <div
          role="status"
          className="px-3 py-2 rounded-[var(--radius-row)] bg-gold/10 border border-gold/25 text-gold-text text-[11px] font-bold"
        >
          {pinNotice}
        </div>
      )}

      {entries.length === 0 ? (
        <p className="px-3.5 py-2.5 rounded-[var(--radius-row)] bg-surface-card border border-dashed border-line text-[11px] font-medium text-text-muted">
          يمكنك تثبيت أهم ٣ إعدادات بالضغط على أيقونة الدبوس داخل أي صفحة للوصول إليها فوراً من هنا.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          {entries.map((entry) => (
            <div
              key={entry.id}
              className="rounded-[var(--radius-row)] bg-surface-card border border-gold/30 hover:border-gold/55 transition-colors flex items-center gap-1.5 p-2"
            >
              <button
                type="button"
                onClick={() => onSelectEntry(entry)}
                className="flex-1 min-w-0 min-h-10 text-right cursor-pointer px-1 flex flex-col justify-center"
              >
                <span className="text-xs font-black text-text-primary truncate">{entry.title}</span>
                <span className="text-[10.5px] font-bold text-text-muted truncate">{entry.sectionLabel}</span>
              </button>
              <button
                type="button"
                onClick={() => onUnpin(entry.id)}
                aria-label={`إلغاء تثبيت ${entry.title}`}
                className="w-7 h-7 rounded-[var(--radius-row)] text-text-muted hover:text-danger hover:bg-danger/10 flex items-center justify-center shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

interface QuickPresetsSectionProps {
  activePresetId: SettingsPresetId | null;
  onApplyPreset: (presetId: SettingsPresetId) => void;
  onUndoPreset: () => void;
}

export const QuickPresetsSection: React.FC<QuickPresetsSectionProps> = ({
  activePresetId,
  onApplyPreset,
  onUndoPreset,
}) => {
  const activeMeta = SETTINGS_PRESETS.find((p) => p.id === activePresetId) || null;

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between px-1">
        <h3 className="text-xs sm:text-sm font-black text-text-primary">أوضاع جاهزة بضغطة واحدة</h3>
        {activeMeta && (
          <button
            type="button"
            onClick={onUndoPreset}
            className="min-h-7 px-2 py-0.5 rounded-[var(--radius-row)] text-[11px] font-black text-accent-text hover:bg-accent/10 flex items-center gap-1 cursor-pointer transition-colors"
          >
            <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span>تراجع</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {SETTINGS_PRESETS.map((preset) => {
          const Icon = PRESET_ICONS[preset.id];
          const styles = PRESET_STYLES[preset.id];
          const isActive = activePresetId === preset.id;

          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset.id)}
              aria-pressed={isActive}
              className={`min-h-[72px] p-2.5 sm:p-3 rounded-[var(--radius-card)] border text-right transition-all cursor-pointer flex flex-col justify-between gap-1.5 active:scale-[0.99] ${
                isActive ? styles.active : styles.idle
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className={`w-7 h-7 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${styles.icon}`}>
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
                {isActive && <span className="text-[10px] font-black">مفعّل</span>}
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="text-[11.5px] sm:text-xs font-black truncate">{preset.title}</div>
                <div className="text-[10px] font-medium text-text-muted truncate hidden sm:block">
                  {preset.shortDesc}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {activeMeta && (
        <div
          role="status"
          className="px-3 py-2 rounded-[var(--radius-row)] bg-surface-card border border-line text-[11px] font-bold text-text-secondary leading-relaxed"
        >
          {activeMeta.appliedSummary}
        </div>
      )}
    </section>
  );
};
