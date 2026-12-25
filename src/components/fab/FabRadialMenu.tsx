/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Search, Zap, Check, Sparkles, BookOpen, Plus, RotateCcw } from 'lucide-react';
import { TabId, PrayerStatus } from '../../types';
import { toArabicNumbers } from '../../utils/hijri';

export interface NavItemType {
  id: TabId;
  label: string;
  icon: React.ElementType;
  color: string;
  badge?: string;
}

export interface FabRadialMenuProps {
  isOpen: boolean;
  activePrayerArabic: string;
  isPrayerLogged: boolean;
  loggedPrayerStatus?: PrayerStatus;
  gender?: 'male' | 'female';
  adhkarText: string;
  adhkarSubLabel?: string;
  isAdhkarAllDone?: boolean;
  quranSubLabel?: string;
  todayTasbeehCount?: number;
  activeTab: TabId;
  navItems: NavItemType[];
  onOpenSpiritualSearch: () => void;
  onQuickLogPrayer: (status?: 'A' | 'B') => void;
  onQuickLogAdhkar: () => void;
  onQuickLogQuran: () => void;
  onQuickTasbeeh: () => void;
  onUndoTasbeeh?: () => void;
  onSelectTab: (tabId: TabId) => void;
}

const TILE_COLOR_CLASSES: Record<string, string> = {
  emerald: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  info: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
  gold: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
  amber: 'bg-orange-500/15 text-orange-700 dark:text-orange-300',
  cyan: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  zinc: 'bg-slate-500/15 text-slate-700 dark:text-slate-300',
};

export const FabRadialMenu: React.FC<FabRadialMenuProps> = ({
  isOpen,
  activePrayerArabic,
  isPrayerLogged,
  loggedPrayerStatus = 'not_yet',
  gender = 'male',
  adhkarText,
  adhkarSubLabel = 'فتح الورد',
  isAdhkarAllDone = false,
  quranSubLabel = '+١ صفحة',
  todayTasbeehCount = 0,
  activeTab,
  navItems,
  onOpenSpiritualSearch,
  onQuickLogPrayer,
  onQuickLogAdhkar,
  onQuickLogQuran,
  onQuickTasbeeh,
  onUndoTasbeeh,
  onSelectTab,
}) => {
  if (!isOpen) return null;

  const optionALabel = gender === 'female' ? 'في وقتها' : 'في الجامع';
  const optionBLabel = gender === 'female' ? 'متأخرة' : 'لوحدي';
  const prayerStatusText =
    loggedPrayerStatus === 'A'
      ? `تمت: ${optionALabel}`
      : loggedPrayerStatus === 'B'
      ? `تمت: ${optionBLabel}`
      : isPrayerLogged
      ? 'تم تسجيل الصلاة'
      : 'سجّل بلمسة واحدة';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.85, y: 30 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.85, y: 20 }}
      transition={{ type: 'spring', damping: 22, stiffness: 320 }}
      role="menu"
      aria-label="قائمة الإنجاز السريع والتنقل"
      className="fixed bottom-20 left-1/2 -translate-x-1/2 flex flex-col items-center gap-3 z-50 w-80 max-w-[92vw] max-h-[calc(100dvh-8.5rem)] overflow-y-auto overscroll-contain touch-pan-y"
      dir="rtl"
    >
      {/* Top Dynamic Quick Completion Pills */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="w-full bg-surface-card/95 backdrop-blur-xl p-2.5 rounded-[var(--radius-card)] border border-line shadow-2xl space-y-2 text-center"
      >
        {/* Spiritual Search Quick Trigger */}
        <button
          type="button"
          onClick={onOpenSpiritualSearch}
          role="menuitem"
          aria-label="البحث الروحي الشامل في القرآن والأذكار والمواقيت"
          className="w-full min-h-11 flex items-center justify-between p-2.5 rounded-[var(--radius-row)] bg-gradient-to-l from-[#312e81] via-[#3730a3] to-emerald-700 text-white shadow-md hover:opacity-95 transition-all cursor-pointer text-start active:scale-[0.98] border border-indigo-400/30 gap-2"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
              <Search className="w-4 h-4 text-amber-300" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-black leading-tight truncate">البحث الروحي الشامل</div>
              <div className="text-[9px] text-white/85 font-semibold truncate">قرآن، أذكار، مواقيت وتقويم</div>
            </div>
          </div>
          <span className="px-2 py-0.5 bg-amber-400 text-zinc-950 rounded-md text-[9px] font-black shrink-0 whitespace-nowrap">
            ضغط مطوّل
          </span>
        </button>

        <div className="flex items-center justify-between px-2 text-[10px] font-black text-amber-700 dark:text-amber-300 pt-0.5">
          <span className="flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            الإنجاز السريع المباشر
          </span>
          <span className="text-[9px] text-text-muted font-bold">دون مغادرة صفحتك</span>
        </div>

        {/* Flexible Current Prayer Quick Log Row */}
        <div
          className={`p-2 rounded-[var(--radius-row)] border transition-colors text-start space-y-1.5 ${
            isPrayerLogged
              ? 'bg-emerald-500/10 border-emerald-500/35'
              : 'bg-amber-500/10 border-amber-500/30'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onQuickLogPrayer()}
              className="flex items-center gap-2 min-w-0 cursor-pointer text-start"
            >
              <div
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
                  isPrayerLogged ? 'bg-emerald-500 text-white' : 'bg-amber-500 text-zinc-950'
                }`}
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-black text-text-primary leading-tight truncate">
                  صلاة {activePrayerArabic}
                </div>
                <div
                  className={`text-[9px] font-bold truncate ${
                    isPrayerLogged
                      ? 'text-emerald-700 dark:text-emerald-300'
                      : 'text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {prayerStatusText}
                </div>
              </div>
            </button>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                role="menuitem"
                onClick={() => onQuickLogPrayer('A')}
                className={`min-h-8 px-2 py-1 rounded-lg text-[10px] font-black border cursor-pointer transition-all whitespace-nowrap ${
                  loggedPrayerStatus === 'A'
                    ? 'bg-emerald-500 text-white border-emerald-500 shadow-xs'
                    : 'bg-surface-card hover:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                }`}
              >
                {optionALabel}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => onQuickLogPrayer('B')}
                className={`min-h-8 px-2 py-1 rounded-lg text-[10px] font-black border cursor-pointer transition-all whitespace-nowrap ${
                  loggedPrayerStatus === 'B'
                    ? 'bg-amber-500 text-zinc-950 border-amber-500 shadow-xs'
                    : 'bg-surface-card hover:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                }`}
              >
                {optionBLabel}
              </button>
            </div>
          </div>
        </div>

        {/* Quran, Adhkar & Quick Tasbeeh */}
        <div className="grid grid-cols-2 gap-1.5">
          {/* Quick Log Adhkar (Live Station) */}
          <button
            type="button"
            onClick={onQuickLogAdhkar}
            role="menuitem"
            aria-label={`فتح ورد الأذكار: ${adhkarText}`}
            className={`min-h-12 flex items-center justify-between p-2 rounded-[var(--radius-row)] active:scale-95 border transition-all cursor-pointer text-start gap-1.5 ${
              isAdhkarAllDone
                ? 'bg-emerald-500/12 hover:bg-emerald-500/20 border-emerald-500/35'
                : 'bg-indigo-500/10 hover:bg-indigo-500/20 border-indigo-500/30'
            }`}
          >
            <div className="space-y-0.5 min-w-0">
              <div className="text-[10px] font-black leading-tight text-text-primary truncate">{adhkarText}</div>
              <div
                className={`text-[9px] font-bold truncate tabular-nums ${
                  isAdhkarAllDone
                    ? 'text-emerald-700 dark:text-emerald-300'
                    : 'text-indigo-700 dark:text-indigo-300'
                }`}
              >
                {adhkarSubLabel}
              </div>
            </div>
            <div
              className={`w-6 h-6 rounded-full text-white flex items-center justify-center shrink-0 ${
                isAdhkarAllDone ? 'bg-emerald-500' : 'bg-indigo-600'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
          </button>

          {/* Quick Log Quran (Live Progress) */}
          <button
            type="button"
            onClick={onQuickLogQuran}
            role="menuitem"
            aria-label="تسجيل قراءة صفحة من القرآن الكريم وإضافتها للإنجاز"
            className="min-h-12 flex items-center justify-between p-2 rounded-[var(--radius-row)] bg-emerald-500/10 hover:bg-emerald-500/20 active:scale-95 border border-emerald-500/30 transition-all cursor-pointer text-start gap-1.5"
          >
            <div className="space-y-0.5 min-w-0">
              <div className="text-[10px] font-black leading-tight text-text-primary truncate">
                ورد القرآن (+١ ص)
              </div>
              <div className="text-[9px] text-emerald-700 dark:text-emerald-300 font-bold truncate tabular-nums">
                {quranSubLabel}
              </div>
            </div>
            <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            </div>
          </button>
        </div>

        {/* Live Tasbeeh Row with Undo */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onQuickTasbeeh}
            role="menuitem"
            aria-label="تسجيل عشر تسبيحات في المسبحة السريعة"
            className="flex-1 min-h-11 flex items-center justify-between p-2 rounded-[var(--radius-row)] bg-amber-500/[0.08] hover:bg-amber-500/15 active:scale-[0.98] text-text-primary border border-amber-500/25 transition-all cursor-pointer text-start gap-1.5"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-6 h-6 rounded-full bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/35 flex items-center justify-center shrink-0">
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <div className="text-[10px] font-black leading-tight truncate">تسبيح سريع (+١٠)</div>
                <div className="text-[9px] text-amber-700 dark:text-amber-300 font-bold truncate tabular-nums">
                  مجموع اليوم: {toArabicNumbers(todayTasbeehCount)}
                </div>
              </div>
            </div>
            <span className="px-2 py-0.5 bg-amber-500 text-zinc-950 rounded-md text-[10px] font-black shrink-0 tabular-nums">
              +١٠
            </span>
          </button>

          {todayTasbeehCount >= 10 && onUndoTasbeeh && (
            <button
              type="button"
              onClick={onUndoTasbeeh}
              aria-label="تراجع عن آخر ١٠ تسبيحات"
              title="تراجع (-١٠)"
              className="min-h-11 px-2.5 rounded-[var(--radius-row)] bg-surface-raised hover:bg-danger/10 text-text-secondary hover:text-danger border border-line hover:border-danger/30 flex items-center gap-1 text-[10px] font-black cursor-pointer shrink-0 transition-colors tabular-nums"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>-١٠</span>
            </button>
          )}
        </div>
      </motion.div>

      {/* Radial Fan / Grid of Main Worship Hubs (3x3 Grid) */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.1 }}
        role="menu"
        aria-label="أقسام العبادات الرئيسية"
        className="w-full bg-surface-card/95 backdrop-blur-xl p-3 rounded-[var(--radius-card)] border border-line shadow-2xl grid grid-cols-3 gap-2"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isCurrent = activeTab === item.id;
          const iconColors = TILE_COLOR_CLASSES[item.color] || TILE_COLOR_CLASSES.emerald;

          return (
            <motion.button
              key={item.id}
              type="button"
              role="menuitem"
              aria-label={`الانتقال إلى تبويب ${item.label}${isCurrent ? ' (التبويب النشط حالياً)' : ''}`}
              aria-current={isCurrent ? 'page' : undefined}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onSelectTab(item.id)}
              className={`min-h-[64px] flex flex-col items-center justify-center gap-1.5 p-2 rounded-[var(--radius-row)] border transition-all cursor-pointer relative ${
                isCurrent
                  ? 'bg-emerald-600 text-white border-emerald-500 shadow-md font-black'
                  : 'bg-surface-raised text-text-secondary border-line hover:text-text-primary hover:bg-surface-page'
              }`}
            >
              {item.badge && (
                <span className="absolute -top-1 -start-1 bg-amber-400 text-zinc-950 text-[8px] font-black px-1.5 py-0.5 rounded-md">
                  {item.badge}
                </span>
              )}
              <div className={`p-1.5 rounded-lg ${isCurrent ? 'bg-white/20 text-white' : iconColors}`}>
                <Icon className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-extrabold leading-tight text-center">
                {item.label}
              </span>
            </motion.button>
          );
        })}
      </motion.div>
    </motion.div>
  );
};

export default FabRadialMenu;
