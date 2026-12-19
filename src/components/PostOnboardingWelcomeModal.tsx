import React from 'react';
import { Compass, Check } from 'lucide-react';
import companionIcon from '../assets/images/hemmaty_logo.png';

interface PostOnboardingWelcomeModalProps {
  isOpen: boolean;
  onStartTour: () => void;
  onExploreOnOwn: () => void;
}

export default function PostOnboardingWelcomeModal({
  isOpen,
  onStartTour,
  onExploreOnOwn,
}: PostOnboardingWelcomeModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-hidden"
      dir="rtl"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="نافذة الترحيب وبدء استخدام تطبيق هِمَّتِي"
        className="bg-surface-card w-full max-w-sm max-h-[calc(100dvh-1.5rem)] rounded-[var(--radius-card)] border border-line shadow-2xl p-5 text-right flex flex-col gap-4 overflow-hidden"
      >
        <div className="flex items-center gap-3 pb-3 border-b border-line shrink-0">
          <div className="w-11 h-11 rounded-[var(--radius-row)] overflow-hidden border border-line bg-surface-raised shrink-0">
            <img
              src={companionIcon}
              alt="شعار تطبيق هِمَّتِي"
              onError={(e) => {
                (e.currentTarget as HTMLImageElement).src = '/images/logo.jpg';
              }}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-bold text-accent-text">مرحباً بك في هِمَّتِي</p>
            <h2 className="text-base font-black text-text-primary leading-tight">
              التطبيق جاهز للاستخدام
            </h2>
          </div>
        </div>

        <p className="text-xs text-text-secondary leading-relaxed font-medium">
          تم ضبط مواقيت مدينتك وإعداداتك بنجاح. هل ترغب في جولة سريعة للتعرف على مزايا التطبيق أم تفضل البدء مباشرة؟
        </p>

        <div className="space-y-2 pt-1 shrink-0">
          <button
            type="button"
            onClick={onStartTour}
            className="w-full min-h-11 py-2.5 px-4 bg-accent hover:bg-accent/90 text-white font-black text-xs rounded-[var(--radius-row)] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>جولة سريعة (دقيقة واحدة)</span>
          </button>

          <button
            type="button"
            onClick={onExploreOnOwn}
            className="w-full min-h-11 py-2.5 px-4 bg-surface-raised hover:bg-surface-page text-text-primary border border-line font-bold text-xs rounded-[var(--radius-row)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>سأستكشف التطبيق بنفسي</span>
          </button>
        </div>
      </div>
    </div>
  );
}
