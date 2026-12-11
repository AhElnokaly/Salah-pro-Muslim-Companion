import React, { useState, useRef, useEffect } from 'react';
import { Menu, Sun, Moon, Monitor, Bell, AlarmClock, Lightbulb, MapPin, MoreHorizontal, Sparkles, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AppSettings, TabId } from '../../types';
import { WeatherWidget } from '../WeatherWidget';
import companionIcon from '../../assets/images/hemmaty_logo.png';

export interface AppHeaderProps {
  settings: AppSettings;
  setSettings: React.Dispatch<React.SetStateAction<AppSettings>>;
  setIsSidebarOpen: (open: boolean) => void;
  setActiveTab: (tab: TabId) => void;
  activeTab?: TabId;
  notificationsCount?: number;
  setIsTourModalOpen: (open: boolean) => void;
  setShowSpiritualModal: (show: boolean) => void;
  headerRippleActive: boolean;
  setHeaderRippleActive: (active: boolean) => void;
  playSpiritualChime: (freq: number) => void;
  isSyncing: boolean;
  isOnline: boolean;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  settings,
  setSettings,
  setIsSidebarOpen,
  setActiveTab,
  activeTab,
  notificationsCount,
  setIsTourModalOpen,
  setShowSpiritualModal,
  headerRippleActive,
  setHeaderRippleActive,
  playSpiritualChime,
  isSyncing,
  isOnline
}) => {
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const moreMenuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent | TouchEvent) => {
      if (moreMenuRef.current && !moreMenuRef.current.contains(event.target as Node)) {
        setIsMoreMenuOpen(false);
      }
    };
    if (isMoreMenuOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isMoreMenuOpen]);

  return (
    <header className="w-full max-w-md md:max-w-xl bg-surface-card border-b border-line px-3 md:px-4 py-2 flex items-center justify-between gap-2 sticky top-0 z-30 shadow-xs transition-colors duration-300 rounded-b-card">
      {/* Right side: Menu + App Brand & Location */}
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <button 
          onClick={() => setIsSidebarOpen(true)}
          className="relative w-8 h-8 rounded-row bg-surface-raised text-text-primary hover:bg-surface-page border border-line transition-colors active:scale-95 cursor-pointer flex items-center justify-center shrink-0"
          title="افتح القائمة الجانبية"
          aria-label="فتح القائمة الجانبية والضبط"
        >
          <span aria-hidden="true" data-touch-target="true" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-11" />
          <Menu className="w-4 h-4" aria-hidden="true" />
        </button>
        
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <div className="relative flex items-center justify-center shrink-0">
            {/* Concentric Expanding Spiritual Ripples */}
            {headerRippleActive && (
              <>
                <motion.span
                  initial={{ scale: 1, opacity: 0.7 }}
                  animate={{ scale: 2.0, opacity: 0 }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="absolute inset-0 rounded-row border-2 border-accent/50 pointer-events-none z-0"
                />
                <motion.span
                  initial={{ scale: 1, opacity: 0.5 }}
                  animate={{ scale: 2.8, opacity: 0 }}
                  transition={{ duration: 1.1, ease: "easeOut", delay: 0.15 }}
                  className="absolute inset-0 rounded-row border border-gold/40 pointer-events-none z-0"
                />
              </>
            )}

            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                setHeaderRippleActive(true);
                setTimeout(() => setHeaderRippleActive(false), 1400);
                playSpiritualChime(523.25);
                setTimeout(() => {
                  setShowSpiritualModal(true);
                }, 250);
              }}
              className="relative w-9 h-9 rounded-row flex items-center justify-center shrink-0 cursor-pointer focus:outline-hidden z-10 transition-colors"
              title="اضغط لتفتح بوابة النفحات الإيمانية"
              aria-label="فتح بوابة النفحات الإيمانية"
            >
              <span aria-hidden="true" data-touch-target="true" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-11 h-11" />
              <span className="w-full h-full rounded-row overflow-hidden border border-line bg-surface-raised block shrink-0">
                <img 
                  src={companionIcon} 
                  alt="هِمَّتِي" 
                  onError={(e) => {
                    (e.currentTarget as HTMLImageElement).src = '/hemmaty_logo.png';
                  }}
                  className="w-full h-full object-cover select-none"
                  referrerPolicy="no-referrer" 
                />
              </span>
              
              {/* Dynamic Smart Network & Sync Status Indicator Dot */}
              {isSyncing ? (
                <span 
                  className="absolute bottom-0 end-0 w-3 h-3 bg-gold border-2 border-surface-card rounded-full z-10"
                  title="جاري التحديث ومزامنة المواقيت أونلاين..."
                />
              ) : isOnline ? (
                <span 
                  className="absolute bottom-0 end-0 w-3 h-3 bg-worship-prayer border-2 border-surface-card rounded-full z-10"
                  title="متصل بالشبكة - الخدمة أونلاين"
                />
              ) : (
                <span 
                  className="absolute bottom-0 end-0 w-3 h-3 bg-danger border-2 border-surface-card rounded-full z-10"
                  title="غير متصل بالشبكة - يعمل أوفلاين بالكامل"
                />
              )}
            </motion.button>
          </div>

          <div className="flex flex-col text-right min-w-0 flex-1">
            <div className="flex items-center gap-1 min-w-0">
              <h1 className="text-base leading-tight font-bold text-text-primary truncate">هِمَّتِي</h1>
            </div>
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                onClick={() => {
                  window.dispatchEvent(new CustomEvent('trigger-gps-sync'));
                }}
                className="relative text-sm leading-none text-text-secondary font-medium inline-flex items-center gap-1 hover:text-accent-text transition-colors cursor-pointer min-w-0"
                title="اضغط لتحديث موقعك ومزامنة المواقيت تلقائياً عبر الـ GPS"
                aria-label="مزامنة وتحديث الموقع الجغرافي والمواقيت"
              >
                <span aria-hidden="true" data-touch-target="true" className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-11" />
                <MapPin className="w-4 h-4 text-worship-prayer shrink-0" aria-hidden="true" />
                <span className="truncate max-w-24">{settings.cityName || 'الإسكندرية'}</span>
              </button>
              <WeatherWidget lat={settings.latitude} lng={settings.longitude} />
            </div>
          </div>
        </div>
      </div>
      
      {/* Left side: Streamlined High-Priority Action Panel */}
      <div className="flex items-center gap-2 shrink-0">
        {/* App Notifications Button */}
        <button 
          onClick={() => {
            if (activeTab && activeTab !== 'home') {
              setActiveTab('home');
              setTimeout(() => {
                window.dispatchEvent(new CustomEvent('open-spiritual-notifications'));
              }, 120);
            } else {
              window.dispatchEvent(new CustomEvent('open-spiritual-notifications'));
            }
          }}
          className="relative w-8 h-8 rounded-row bg-surface-raised text-worship-adhkar hover:bg-surface-page border border-line transition-colors active:scale-95 cursor-pointer flex items-center justify-center shrink-0"
          title="الإشعارات والتنبيهات الإيمانية"
          aria-label="عرض الإشعارات والتنبيهات الإيمانية"
        >
          <span aria-hidden="true" data-touch-target="true" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-11" />
          <Bell className="w-4 h-4" aria-hidden="true" />
          {typeof notificationsCount === 'number' && notificationsCount > 0 ? (
            <span className="absolute -top-1 -end-1 min-w-5 h-5 px-1 bg-danger text-white dark:text-surface-page text-sm leading-none font-bold rounded-full flex items-center justify-center border-2 border-surface-card z-10">
              {notificationsCount > 9 ? '+9' : notificationsCount}
            </span>
          ) : null}
        </button>

        {/* Worship Alarms Shortcut Button */}
        <button 
          onClick={() => setActiveTab('alarms')}
          className="relative w-8 h-8 rounded-row bg-surface-raised text-gold-text hover:bg-surface-page border border-line transition-colors active:scale-95 cursor-pointer flex items-center justify-center shrink-0"
          title="منبهات العبادات والصلوات"
          aria-label="منبهات العبادات والصلوات"
        >
          <span aria-hidden="true" data-touch-target="true" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-11" />
          <AlarmClock className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Quick Actions Dropdown Menu */}
        <div className="relative" ref={moreMenuRef}>
          <button 
            onClick={() => setIsMoreMenuOpen(prev => !prev)}
            className={`relative w-8 h-8 rounded-row border transition-colors active:scale-95 cursor-pointer flex items-center justify-center shrink-0 ${
              isMoreMenuOpen
                ? 'bg-surface-page text-accent-text border-accent'
                : 'bg-surface-raised text-text-primary hover:bg-surface-page border-line'
            }`}
            title="المزيد من الأدوات السريعة"
            aria-label="فتح قائمة الأدوات السريعة"
            aria-expanded={isMoreMenuOpen}
          >
            <span aria-hidden="true" data-touch-target="true" className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-11" />
            <MoreHorizontal className="w-4 h-4" aria-hidden="true" />
          </button>

          {/* Floating Dropdown Card */}
          <AnimatePresence>
            {isMoreMenuOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: -6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -6 }}
                transition={{ duration: 0.16, ease: 'easeOut' }}
                className="absolute left-0 mt-2 w-72 bg-surface-card rounded-card border border-line shadow-xl p-3 z-50 text-right overflow-hidden space-y-2.5"
              >
                {/* Header title */}
                <div className="flex items-center justify-between px-1.5 pb-1.5 border-b border-line">
                  <span className="text-sm font-bold text-text-primary">أدوات سريعة</span>
                  <span className="text-sm text-text-muted font-medium">خيارات همّتي</span>
                </div>

                {/* Theme Switcher Segmented Control */}
                <div className="bg-surface-raised p-1 rounded-row flex items-center justify-between gap-1 border border-line">
                  <button
                    type="button"
                    onClick={() => setSettings(prev => ({ ...prev, theme: 'light' }))}
                    className={`min-h-11 flex-1 py-1.5 px-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      settings.theme === 'light'
                        ? 'bg-surface-card text-accent-text font-bold border border-line shadow-2xs'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                    title="المظهر النهاري"
                    aria-label="تفعيل المظهر النهاري"
                  >
                    <Sun className="w-4 h-4 text-gold shrink-0" aria-hidden="true" />
                    <span>نهاري</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSettings(prev => ({ ...prev, theme: 'dark' }))}
                    className={`min-h-11 flex-1 py-1.5 px-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      settings.theme === 'dark'
                        ? 'bg-surface-card text-accent-text font-bold border border-line shadow-2xs'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                    title="المظهر الليلي"
                    aria-label="تفعيل المظهر الليلي"
                  >
                    <Moon className="w-4 h-4 text-info shrink-0" aria-hidden="true" />
                    <span>ليلي</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSettings(prev => ({ ...prev, theme: 'system' }))}
                    className={`min-h-11 flex-1 py-1.5 px-2 rounded-lg text-sm font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      settings.theme === 'system'
                        ? 'bg-surface-card text-accent-text font-bold border border-line shadow-2xs'
                        : 'text-text-secondary hover:text-text-primary'
                    }`}
                    title="المظهر التلقائي حسب النظام"
                    aria-label="تفعيل المظهر التلقائي حسب النظام"
                  >
                    <Monitor className="w-4 h-4 text-text-secondary shrink-0" aria-hidden="true" />
                    <span>تلقائي</span>
                  </button>
                </div>

                {/* Menu items list */}
                <div className="space-y-1">
                  {/* Minaret / Athan Simulator Item */}
                  <button
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      setTimeout(() => {
                        window.dispatchEvent(new CustomEvent('trigger-athan-simulation'));
                      }, 100);
                    }}
                    className="min-h-11 w-full px-2.5 py-2 rounded-row hover:bg-surface-raised text-text-primary transition-colors flex items-center gap-2.5 text-right cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-row bg-surface-raised border border-line text-worship-prayer flex items-center justify-center shrink-0">
                      <Volume2 className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="text-sm font-bold text-text-primary">محاكاة تجربة الأذان</span>
                      <span className="text-sm text-text-secondary truncate">سماع صوت وتكبيرات الأذان الحية</span>
                    </div>
                  </button>

                  {/* Interactive Guide / Tour Item */}
                  <button
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      setIsTourModalOpen(true);
                    }}
                    className="min-h-11 w-full px-2.5 py-2 rounded-row hover:bg-surface-raised text-text-primary transition-colors flex items-center gap-2.5 text-right cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-row bg-surface-raised border border-line text-info flex items-center justify-center shrink-0">
                      <Lightbulb className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="text-sm font-bold text-text-primary">جولة في مزايا همّتي</span>
                      <span className="text-sm text-text-secondary truncate">استكشاف المزايا والخصائص التفاعلية</span>
                    </div>
                  </button>

                  {/* Spiritual Portal Shortcut */}
                  <button
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      setShowSpiritualModal(true);
                    }}
                    className="min-h-11 w-full px-2.5 py-2 rounded-row hover:bg-surface-raised text-text-primary transition-colors flex items-center gap-2.5 text-right cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-row bg-surface-raised border border-line text-gold-text flex items-center justify-center shrink-0">
                      <Sparkles className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="text-sm font-bold text-text-primary">النفحات والرسائل الإيمانية</span>
                      <span className="text-sm text-text-secondary truncate">إشراقات وأذكار لرفع الهمّة</span>
                    </div>
                  </button>

                  {/* GPS Location Refresh */}
                  <button
                    onClick={() => {
                      setIsMoreMenuOpen(false);
                      window.dispatchEvent(new CustomEvent('trigger-gps-sync'));
                    }}
                    className="min-h-11 w-full px-2.5 py-2 rounded-row hover:bg-surface-raised text-text-primary transition-colors flex items-center gap-2.5 text-right cursor-pointer"
                  >
                    <span className="w-8 h-8 rounded-row bg-surface-raised border border-line text-worship-fasting flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="flex flex-col min-w-0 flex-1">
                      <span className="text-sm font-bold text-text-primary">تحديث الموقع عبر GPS</span>
                      <span className="text-sm text-text-secondary truncate">مزامنة مواقيت {settings.cityName || 'المدينة'}</span>
                    </div>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};
