import React from 'react';
import { Home, BookOpen, Compass, Calendar } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TabId, PrayerLog, PrayerName, QuranKhatma, QuranSession, PrayerTimes } from '../../types';
import SmartFabSystem from '../SmartFabSystem';
import { getArabicPrayerName } from '../../utils/prayerCalc';
import type { PrayerKey } from '../../utils/adhkarCalc';

export interface AppBottomNavProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  isFabOpen: boolean;
  setIsFabOpen: (open: boolean) => void;
  currentPrayerName: PrayerName;
  nextPrayerName: PrayerName | string;
  prayerLogs: Record<string, Record<string, PrayerLog>>;
  khatmat?: QuranKhatma[];
  quranSessions?: QuranSession[];
  dhikrLogs?: Record<string, Record<string, number>>;
  gender?: 'male' | 'female';
  prayerTimes?: PrayerTimes;
  onOpenAdhkarAction?: (categoryId: string, prayerKey?: PrayerKey) => void;
  setToastMessage: (msg: string | null) => void;
}

export const AppBottomNav: React.FC<AppBottomNavProps> = ({
  activeTab,
  setActiveTab,
  isFabOpen,
  setIsFabOpen,
  currentPrayerName,
  nextPrayerName,
  prayerLogs,
  khatmat,
  quranSessions,
  dhikrLogs,
  gender,
  prayerTimes,
  onOpenAdhkarAction,
  setToastMessage,
}) => {
  const currentPrayerArabic = getArabicPrayerName(currentPrayerName);
  const nextKey = (typeof nextPrayerName === 'string' ? nextPrayerName : 'Asr') as PrayerName;
  const nextPrayerArabic = getArabicPrayerName(nextKey);

  return (
    <nav
      aria-label="شريط التنقل الرئيسي للتطبيق"
      className="fixed bottom-0 start-0 end-0 bg-surface-card border-t border-line py-1.5 px-2 shadow-xl z-40 grid grid-cols-5 items-center w-full max-w-md md:max-w-xl lg:max-w-2xl mx-auto rounded-t-card transition-colors duration-300"
    >
      {/* Backdrop overlay when FAB fan menu is open */}
      <AnimatePresence>
        {isFabOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsFabOpen(false)}
            role="button"
            aria-label="إغلاق القائمة السريعة"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Escape' || e.key === 'Enter') setIsFabOpen(false);
            }}
            className="fixed inset-0 bg-black/60 z-30"
          />
        )}
      </AnimatePresence>

      {/* 1. Home Dashboard */}
      <button
        onClick={() => {
          setIsFabOpen(false);
          setActiveTab('home');
        }}
        className={`flex flex-col items-center justify-center gap-1 min-h-11 py-1 px-1.5 rounded-row cursor-pointer transition-colors active:scale-95 ${
          activeTab === 'home'
            ? 'text-accent-text font-bold bg-surface-raised'
            : 'text-text-secondary font-medium hover:text-text-primary'
        }`}
        aria-label="الصفحة الرئيسية ومواقيت الصلاة"
        aria-current={activeTab === 'home' ? 'page' : undefined}
      >
        <Home className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="text-[11px] sm:text-xs leading-none whitespace-nowrap">الرئيسية</span>
      </button>

      {/* 2. Adhkar & Remembrance */}
      <button
        onClick={() => {
          setIsFabOpen(false);
          setActiveTab('adhkar');
        }}
        className={`flex flex-col items-center justify-center gap-1 min-h-11 py-1 px-1.5 rounded-row cursor-pointer transition-colors active:scale-95 ${
          activeTab === 'adhkar'
            ? 'text-accent-text font-bold bg-surface-raised'
            : 'text-text-secondary font-medium hover:text-text-primary'
        }`}
        aria-label="حصن المسلم والأذكار اليومية"
        aria-current={activeTab === 'adhkar' ? 'page' : undefined}
      >
        <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="text-[11px] sm:text-xs leading-none whitespace-nowrap">الأذكار</span>
      </button>

      {/* 3. Central Raised FAB (Smart Radial Speed-Dial & Quick Log System) */}
      <SmartFabSystem
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isFabOpen={isFabOpen}
        setIsFabOpen={setIsFabOpen}
        currentPrayerArabic={currentPrayerArabic}
        currentPrayerKey={currentPrayerName}
        nextPrayerArabic={nextPrayerArabic}
        nextPrayerKey={nextKey}
        prayerLogs={prayerLogs}
        khatmat={khatmat}
        quranSessions={quranSessions}
        dhikrLogs={dhikrLogs}
        gender={gender}
        prayerTimes={prayerTimes}
        onOpenAdhkarAction={onOpenAdhkarAction}
        setToastMessage={setToastMessage}
      />

      {/* 4. Qibla Compass */}
      <button
        onClick={() => {
          setIsFabOpen(false);
          setActiveTab('qibla');
        }}
        className={`flex flex-col items-center justify-center gap-1 min-h-11 py-1 px-1.5 rounded-row cursor-pointer transition-colors active:scale-95 ${
          activeTab === 'qibla'
            ? 'text-accent-text font-bold bg-surface-raised'
            : 'text-text-secondary font-medium hover:text-text-primary'
        }`}
        aria-label="تحديد اتجاه القبلة الشريفة"
        aria-current={activeTab === 'qibla' ? 'page' : undefined}
      >
        <Compass className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="text-[11px] sm:text-xs leading-none whitespace-nowrap">القبلة</span>
      </button>

      {/* 5. Hijri Calendar */}
      <button
        onClick={() => {
          setIsFabOpen(false);
          setActiveTab('calendar');
        }}
        className={`flex flex-col items-center justify-center gap-1 min-h-11 py-1 px-1.5 rounded-row cursor-pointer transition-colors active:scale-95 ${
          activeTab === 'calendar'
            ? 'text-accent-text font-bold bg-surface-raised'
            : 'text-text-secondary font-medium hover:text-text-primary'
        }`}
        aria-label="التقويم الهجري والمناسبات الإسلامية"
        aria-current={activeTab === 'calendar' ? 'page' : undefined}
      >
        <Calendar className="w-5 h-5 shrink-0" aria-hidden="true" />
        <span className="text-[11px] sm:text-xs leading-none whitespace-nowrap">التقويم</span>
      </button>
    </nav>
  );
};
