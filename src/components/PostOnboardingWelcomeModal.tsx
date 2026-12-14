import React from 'react';
import { Sparkles, Compass, Check } from 'lucide-react';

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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      dir="rtl"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="نافذة الترحيب وبدء استخدام تطبيق هِمَّتِي"
        className="bg-surface-card w-full max-w-md rounded-[var(--radius-card)] border border-line shadow-2xl p-6 text-right space-y-5 relative overflow-hidden"
      >
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-accent/15 text-accent-text rounded-[var(--radius-row)] flex items-center justify-center shrink-0">
            <Sparkles className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <span className="text-[11px] font-black bg-accent/10 text-accent-text px-2.5 py-0.5 rounded-md border border-accent/25 inline-block">
              مرحباً بك في تطبيق هِمَّتِي
            </span>
            <h2 className="text-lg font-black text-text-primary mt-1">
              التطبيق جاهز للاستخدام!
            </h2>
          </div>
        </div>

        <p className="text-xs text-text-secondary leading-relaxed font-semibold">
          تم ضبط مواقيت مدينتك وإعداداتك بنجاح. هل ترغب في جولة تعارف سريعة (دقيقة واحدة) لمحتوى التطبيق أم تفضل الاستكشاف بنفسك؟
        </p>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={onStartTour}
            className="w-full min-h-11 py-3 px-4 bg-accent hover:opacity-90 text-white font-black text-xs rounded-[var(--radius-row)] transition-opacity flex items-center justify-center gap-2 cursor-pointer"
          >
            <Compass className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>جولة سريعة (دقيقة واحدة)</span>
          </button>

          <button
            type="button"
            onClick={onExploreOnOwn}
            className="w-full min-h-11 py-3 px-4 bg-surface-raised hover:bg-surface-page text-text-primary border border-line font-bold text-xs rounded-[var(--radius-row)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>سأستكشف التطبيق بنفسي</span>
          </button>
        </div>
      </div>
    </div>
  );
}
