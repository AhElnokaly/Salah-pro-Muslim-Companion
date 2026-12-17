import React, { useState } from 'react';
import { Sliders, Home, BarChart3, BookOpen, Moon, Lightbulb, Sparkles, Heart, CheckCircle2 } from 'lucide-react';
import {
  DASHBOARD_SECTION_REGISTRY,
  getDashboardSectionsConfig,
  saveDashboardSectionsConfig,
  DashboardSectionId,
} from '../dashboard/dashboardSections';
import ToggleSwitch from '../ui/ToggleSwitch';
import { toArabicNumbers } from '../../utils/hijri';

const SECTION_ICONS: Record<DashboardSectionId, React.ElementType> = {
  heroCard: Home,
  progressCard: BarChart3,
  quranSummary: BookOpen,
  khushuSummary: Moon,
  companionInsights: Lightbulb,
  sacredHours: Sparkles,
  featureDiscovery: Lightbulb,
  pinnedFavorite: Heart,
};

interface DashboardSectionsTabProps {
  embedded?: boolean;
}

export default function DashboardSectionsTab({ embedded = false }: DashboardSectionsTabProps) {
  const [dashboardSections, setDashboardSections] = useState<Record<DashboardSectionId, boolean>>(() =>
    getDashboardSectionsConfig()
  );

  const handleToggleDashboardSection = (id: DashboardSectionId) => {
    setDashboardSections((prev) => {
      const updated = { ...prev, [id]: !prev[id] };
      saveDashboardSectionsConfig(updated);
      return updated;
    });
  };

  const toggleableSections = (Object.keys(DASHBOARD_SECTION_REGISTRY) as DashboardSectionId[]).filter(
    (id) => !DASHBOARD_SECTION_REGISTRY[id].alwaysVisible
  );
  const enabledCount = toggleableSections.filter(
    (id) => dashboardSections[id] ?? DASHBOARD_SECTION_REGISTRY[id].defaultEnabled
  ).length;

  return (
    <div id="settings-dashboard-sections" className="space-y-4" dir="rtl">
      {!embedded && (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
            <Sliders className="w-4.5 h-4.5 text-accent-text" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-text-primary">تخصيص شاشة الرئيسية</h2>
            <p className="text-xs text-text-muted font-medium">
              اختر الأقسام والبطاقات المعروضة في الصفحة الرئيسية لتناسب احتياجك اليومي
            </p>
          </div>
        </div>
      )}

      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            {embedded && <Sliders className="w-4 h-4 text-accent-text shrink-0" />}
            <span className={embedded ? 'text-sm font-black text-text-primary' : 'text-xs font-black text-text-secondary'}>
              {embedded ? 'أقسام الشاشة الرئيسية' : 'الأقسام الاختيارية'}
            </span>
          </div>
          <span className="text-[11px] font-black text-accent-text bg-accent/10 border border-accent/25 px-2.5 py-0.5 rounded-[var(--radius-row)] tabular-nums">
            {toArabicNumbers(enabledCount)} من {toArabicNumbers(toggleableSections.length)} مفعّلة
          </span>
        </div>

        <div className="space-y-2.5">
          {(Object.keys(DASHBOARD_SECTION_REGISTRY) as DashboardSectionId[]).map((secId) => {
            const sec = DASHBOARD_SECTION_REGISTRY[secId];
            const isEnabled = sec.alwaysVisible ? true : (dashboardSections[secId] ?? sec.defaultEnabled);
            const Icon = SECTION_ICONS[secId];

            return (
              <div
                key={secId}
                className="p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-[var(--radius-row)] bg-surface-card border border-line flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4 text-accent-text" />
                </div>
                <div className="space-y-0.5 text-right flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black text-text-primary">{sec.label}</span>
                    {sec.alwaysVisible && (
                      <span className="text-[10px] bg-accent/10 text-accent-text font-extrabold px-2 py-0.5 rounded-[var(--radius-row)] border border-accent/25 whitespace-nowrap">
                        أساسي
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-text-muted font-medium leading-relaxed">{sec.description}</p>
                </div>

                {!sec.alwaysVisible ? (
                  <ToggleSwitch
                    checked={isEnabled}
                    onChange={() => handleToggleDashboardSection(secId)}
                    ariaLabel={sec.label}
                  />
                ) : (
                  <span className="text-xs font-black text-accent-text flex items-center gap-1 shrink-0 whitespace-nowrap">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>مفعّل</span>
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <p className="text-xs text-accent-text font-bold flex items-center justify-center gap-1.5 pt-3 border-t border-line">
          <Lightbulb className="w-3.5 h-3.5 shrink-0" />
          <span>الأقسام غير المفعّلة لا يتم تحميلها لتوفير السرعة والأداء.</span>
        </p>
      </div>
    </div>
  );
}
