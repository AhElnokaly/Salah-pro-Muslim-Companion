import React, { useState, useEffect } from 'react';
import { safeSetItem, safeGetItem } from '../utils/storage';
import { CheckCircle2, Circle, Sparkles, ChevronDown, ChevronUp, Compass, BookOpen, Clock, Heart } from 'lucide-react';
import { toArabicNumbers } from '../utils/hijri';

interface GettingStartedChecklistProps {
  hasLoggedPrayer: boolean;
  hasUsedTasbih: boolean;
  hasVisitedQibla: boolean;
  hasStartedKhatma: boolean;
  onNavigateTab: (tab: string) => void;
}

export default function GettingStartedChecklist({
  hasLoggedPrayer,
  hasUsedTasbih,
  hasVisitedQibla,
  hasStartedKhatma,
  onNavigateTab
}: GettingStartedChecklistProps) {
  const [isDismissed, setIsDismissed] = useState(() => {
    return safeGetItem('salah_getting_started_dismissed') === 'true';
  });
  const [isExpanded, setIsExpanded] = useState(true);

  // Auto-dismiss if all required tasks are done
  useEffect(() => {
    if (hasLoggedPrayer && hasUsedTasbih && hasVisitedQibla) {
      const timer = setTimeout(() => {
        setIsDismissed(true);
        safeSetItem('salah_getting_started_dismissed', 'true');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [hasLoggedPrayer, hasUsedTasbih, hasVisitedQibla]);

  if (isDismissed) return null;

  const tasks = [
    {
      id: 'prayer',
      title: 'سجّل أول صلاة في جدول الصلوات',
      done: hasLoggedPrayer,
      action: () => onNavigateTab('salah'),
      icon: Clock,
      required: true
    },
    {
      id: 'tasbih',
      title: 'جرّب المسبحة الإلكترونية التفاعلية',
      done: hasUsedTasbih,
      action: () => onNavigateTab('adhkar'),
      icon: Heart,
      required: true
    },
    {
      id: 'qibla',
      title: 'افتح بوصلة القبلة لتحديد الاتجاه',
      done: hasVisitedQibla,
      action: () => onNavigateTab('qibla'),
      icon: Compass,
      required: true
    },
    {
      id: 'khatma',
      title: 'ابدأ ختمة قرآنية جديدة (اختياري)',
      done: hasStartedKhatma,
      action: () => onNavigateTab('quran'),
      icon: BookOpen,
      required: false
    }
  ];

  const completedCount = tasks.filter(t => t.done).length;
  const totalCount = tasks.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="bg-surface-card rounded-card p-4 sm:p-5 border border-line space-y-3 text-right transition-colors shadow-sm">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2.5 cursor-pointer text-text-primary font-bold text-sm"
        >
          <div className="p-2 bg-accent/15 text-accent rounded-row border border-accent/25 shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div className="text-right">
            <h3 className="text-xs sm:text-sm font-bold flex items-center gap-1.5 flex-wrap">
              <span>خطوات البداية السريعة</span>
              <span className="text-[11px] bg-accent/15 text-accent-text font-semibold px-2 py-0.5 rounded-full">
                {toArabicNumbers(completedCount)} من {toArabicNumbers(totalCount)} مكتمل
              </span>
            </h3>
            <p className="text-[11px] text-text-muted font-medium">تعلّم بالممارسة — انجز أفعالك الإيمانية الأولى</p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            aria-label={isExpanded ? 'طي قائمة خطوات البداية السريعة' : 'توسيع قائمة خطوات البداية السريعة'}
            className="p-1.5 text-text-muted hover:text-text-primary rounded-xl cursor-pointer transition-colors"
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsDismissed(true);
              safeSetItem('salah_getting_started_dismissed', 'true');
            }}
            className="min-h-8 text-[11px] font-semibold text-text-muted hover:text-text-primary cursor-pointer px-2 transition-colors rounded-lg hover:bg-surface-raised"
            title="إغلاق هذه القائمة"
          >
            تجاهل
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-surface-raised rounded-full h-1.5 overflow-hidden">
        <div
          className="bg-accent h-full transition-all duration-500 rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Task List */}
      {isExpanded && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
          {tasks.map((task) => {
            const Icon = task.icon;
            return (
              <button
                key={task.id}
                type="button"
                onClick={task.action}
                className={`p-3 rounded-row border text-right flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  task.done
                    ? 'bg-accent/10 border-accent/35 text-accent-text'
                    : 'bg-surface-page/70 dark:bg-surface-raised/60 border-line hover:border-accent/45 text-text-primary'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  {task.done ? (
                    <CheckCircle2 className="w-4 h-4 text-accent shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-text-muted shrink-0" />
                  )}
                  <span className={`text-xs font-semibold truncate ${task.done ? 'line-through opacity-80' : ''}`}>
                    {task.title}
                  </span>
                </div>
                <Icon className={`w-3.5 h-3.5 shrink-0 ${task.done ? 'text-accent' : 'text-text-muted'}`} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
