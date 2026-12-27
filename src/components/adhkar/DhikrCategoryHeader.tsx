/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Maximize2,
  RotateCcw,
  Clock,
  Settings,
  Award,
  Sunrise,
  Sun,
  CloudSun,
  Sunset,
  Moon,
} from 'lucide-react';
import { DhikrCategory, DhikrItem } from '../../utils/adhkarData';
import { PrayerKey } from '../../utils/adhkarCalc';

export interface PrayerSwitcherItem {
  key: PrayerKey;
  name: string;
  icon: string;
}

export interface DhikrCategoryHeaderProps {
  category: DhikrCategory;
  viewMode: 'cards' | 'list';
  fontSize: 'md' | 'lg' | 'xl';
  selectedPrayerForPostAdhkar: PrayerKey;
  activePrayerKey: string | null;
  prayerSwitcher: PrayerSwitcherItem[];
  onBack: () => void;
  onChangeViewMode: (mode: 'cards' | 'list') => void;
  onChangeFontSize: (size: 'md' | 'lg' | 'xl') => void;
  onMarkAllDone: () => void;
  onOpenFocusMode: () => void;
  onResetCategory: () => void;
  onSelectPostPrayer: (key: PrayerKey) => void;
  getItemCurrentCount: (catId: string, itemId: string, prayerKey?: PrayerKey) => number;
  getItemTargetCount: (catId: string, item: DhikrItem, prayerKey?: PrayerKey) => number;
  getCategoryVisibleItems: (cat: DhikrCategory, prayerKey: PrayerKey) => DhikrItem[];
  onOpenTimingModal?: (tab?: 'morning' | 'evening') => void;
  isTouchLocked?: boolean;
}

const renderPrayerIcon = (key: PrayerKey, isSelected: boolean) => {
  const cls = `w-4 h-4 shrink-0 ${isSelected ? 'text-white' : 'text-text-muted'}`;
  switch (key) {
    case 'fajr':
      return <Sunrise className={cls} />;
    case 'dhuhr':
      return <Sun className={cls} />;
    case 'asr':
      return <CloudSun className={cls} />;
    case 'maghrib':
      return <Sunset className={cls} />;
    case 'isha':
    default:
      return <Moon className={cls} />;
  }
};

export const DhikrCategoryHeader: React.FC<DhikrCategoryHeaderProps> = ({
  category,
  viewMode,
  fontSize,
  selectedPrayerForPostAdhkar,
  activePrayerKey,
  prayerSwitcher,
  onBack,
  onChangeViewMode,
  onChangeFontSize,
  onMarkAllDone,
  onOpenFocusMode,
  onResetCategory,
  onSelectPostPrayer,
  getItemCurrentCount,
  getItemTargetCount,
  getCategoryVisibleItems,
  onOpenTimingModal,
  isTouchLocked = false,
}) => {
  return (
    <div className="space-y-2.5">
      {/* Compact Header & Controls Card */}
      <div className="bg-surface-card px-3 py-2.5 sm:px-4 sm:py-3 rounded-[var(--radius-card)] border border-line space-y-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBack}
            disabled={isTouchLocked}
            className="min-h-9 py-1.5 px-2.5 bg-surface-raised hover:bg-surface-page border border-line text-text-primary font-extrabold rounded-[var(--radius-row)] text-xs transition-colors flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0 whitespace-nowrap"
          >
            <ChevronRight className="w-4 h-4 shrink-0" />
            <span>المحطات</span>
          </button>

          <h3 className="font-black text-text-primary text-xs sm:text-sm flex items-center justify-center gap-1.5 truncate min-w-0">
            <BookOpen className="w-3.5 h-3.5 text-accent-text shrink-0" />
            <span className="truncate">{category.arabicName}</span>
          </h3>

          {(category.id === 'morning' || category.id === 'evening') && onOpenTimingModal ? (
            <button
              type="button"
              onClick={() => onOpenTimingModal(category.id as 'morning' | 'evening')}
              className="min-h-9 py-1 px-2.5 rounded-[var(--radius-row)] bg-gold/15 hover:bg-gold/25 border border-gold/30 text-gold-text font-black text-[11px] transition-colors cursor-pointer flex items-center gap-1 whitespace-nowrap shrink-0"
              title="التحكم بموعد التنبيه اليومي"
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              <span className="hidden sm:inline">الموعد</span>
              <Settings className="w-3 h-3 shrink-0 sm:hidden" />
            </button>
          ) : (
            <span className="w-10 shrink-0" aria-hidden="true" />
          )}
        </div>

        {/* Compact Controls Toolbar Bar */}
        {!isTouchLocked && (
        <div className="flex items-center justify-between gap-1.5 overflow-x-auto pt-2 border-t border-line/80 no-scrollbar">
          {/* View mode & Font size */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="flex bg-surface-raised border border-line p-0.5 rounded-[var(--radius-row)]">
              <button
                type="button"
                onClick={() => onChangeViewMode('cards')}
                className={`min-h-8 px-2.5 py-0.5 rounded-lg text-[11px] font-black transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'cards'
                    ? 'bg-accent text-white'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                بطاقات
              </button>
              <button
                type="button"
                onClick={() => onChangeViewMode('list')}
                className={`min-h-8 px-2.5 py-0.5 rounded-lg text-[11px] font-black transition-colors cursor-pointer whitespace-nowrap ${
                  viewMode === 'list'
                    ? 'bg-accent text-white'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                قائمة
              </button>
            </div>

            <div className="flex bg-surface-raised border border-line p-0.5 rounded-[var(--radius-row)] items-center gap-0.5">
              {(['md', 'lg', 'xl'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => onChangeFontSize(sz)}
                  className={`min-h-8 px-2 py-0.5 rounded-lg text-[11px] font-black cursor-pointer transition-colors whitespace-nowrap ${
                    fontSize === sz
                      ? 'bg-surface-card text-accent-text border border-line'
                      : 'text-text-muted hover:text-text-primary'
                  }`}
                  title={sz === 'md' ? 'خط صغير' : sz === 'lg' ? 'خط متوسط' : 'خط كبير'}
                >
                  {sz === 'md' ? 'ص' : sz === 'lg' ? 'و' : 'ك'}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onMarkAllDone}
              className="min-h-8 py-1 px-2.5 bg-accent/10 text-accent-text hover:bg-accent/20 rounded-[var(--radius-row)] transition-colors cursor-pointer text-[11px] font-black flex items-center gap-1 border border-accent/25 whitespace-nowrap"
              title="تعليم كافة أذكار هذا القسم كـ مقروءة"
              aria-label={`إكمال كافة أذكار ${category.arabicName}`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>الكل</span>
            </button>

            <button
              type="button"
              onClick={onOpenFocusMode}
              className="min-h-8 py-1 px-2.5 bg-info/10 text-info hover:bg-info/20 rounded-[var(--radius-row)] transition-colors cursor-pointer text-[11px] font-black flex items-center gap-1 border border-info/25 whitespace-nowrap"
              title="وضع التركيز بملء الشاشة"
              aria-label="تفعيل وضع التركيز بملء الشاشة"
            >
              <Maximize2 className="w-3.5 h-3.5 shrink-0" />
              <span>تركيز</span>
            </button>

            <button
              type="button"
              onClick={onResetCategory}
              className="min-h-8 min-w-8 p-1.5 bg-surface-raised border border-line text-text-muted hover:text-text-primary hover:bg-surface-page rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center justify-center shrink-0"
              title="إعادة ضبط أذكار هذه الفئة"
              aria-label={`إعادة ضبط عدادات أذكار ${category.arabicName}`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
        )}

        {/* Ayat Al-Kursi compact note */}
        {category.id === 'ayat_kursi' && (
          <div className="pt-1.5 border-t border-line/60 flex items-center gap-1.5 text-[11px] font-bold text-gold-text">
            <Award className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">سيدة آي القرآن الكريم · سورة البقرة الآية ٢٥٥</span>
          </div>
        )}
      </div>

      {/* POST-PRAYER SWITCHER */}
      {category.id === 'after_prayer' && (
        <div className="bg-surface-card p-3.5 rounded-[var(--radius-card)] border border-line space-y-2.5">
          <span className="text-xs font-extrabold text-text-secondary block">
            اختر الصلاة التي تتلو أذكارها الآن:
          </span>
          <div className="grid grid-cols-5 gap-1.5 p-1 bg-surface-raised border border-line rounded-[var(--radius-row)]">
            {prayerSwitcher.map((p) => {
              const isSelected = selectedPrayerForPostAdhkar === p.key;
              const isCurrentActive = activePrayerKey === p.key;

              const prayerVisibleItems = getCategoryVisibleItems(category, p.key);
              let prayerDone = prayerVisibleItems.length > 0;
              prayerVisibleItems.forEach((it) => {
                const c = getItemCurrentCount('after_prayer', it.id, p.key);
                const req = getItemTargetCount('after_prayer', it, p.key);
                if (c < req) prayerDone = false;
              });

              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => onSelectPostPrayer(p.key)}
                  className={`min-h-11 py-2 px-1.5 rounded-lg text-xs font-black transition-colors flex flex-col sm:flex-row items-center justify-center gap-1 cursor-pointer ${
                    isSelected
                      ? 'bg-accent text-white'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-card'
                  }`}
                >
                  {renderPrayerIcon(p.key, isSelected)}
                  <span>{p.name}</span>
                  {prayerDone && (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? 'text-white' : 'text-accent-text'
                      }`}
                    />
                  )}
                  {isCurrentActive && !prayerDone && (
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isSelected ? 'bg-white' : 'bg-gold'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default DhikrCategoryHeader;
