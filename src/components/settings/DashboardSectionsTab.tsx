import React, { useEffect, useState } from 'react';
import { Sliders, Home, BarChart3, BookOpen, Moon, Lightbulb, Sparkles, Heart } from 'lucide-react';
import {
  DASHBOARD_SECTION_REGISTRY,
  getDashboardSectionsConfig,
  saveDashboardSectionsConfig,
  DashboardSectionId,
} from '../dashboard/dashboardSections';
import { toArabicNumbers } from '../../utils/hijri';
import {
  EmptyFilteredGroupNotice,
  SettingExpandableCard,
  SettingGroupToolbar,
} from './ui/SettingExpandableCard';
import { useSettingsCardExtras } from './SettingsContext';
import {
  areAllCardsExpanded,
  createInitialExpandedState,
  setAllExpandedCards,
  toggleExpandedCard,
} from './settingsCardState';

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

const ALL_SECTION_IDS = Object.keys(DASHBOARD_SECTION_REGISTRY) as DashboardSectionId[];

export default function DashboardSectionsTab({ embedded = false }: DashboardSectionsTabProps) {
  const [dashboardSections, setDashboardSections] = useState<Record<DashboardSectionId, boolean>>(() =>
    getDashboardSectionsConfig()
  );
  const [expanded, setExpanded] = useState(() => createInitialExpandedState(ALL_SECTION_IDS));
  const extras = useSettingsCardExtras();

  useEffect(() => {
    if (!extras.focusTarget) return;
    if ((ALL_SECTION_IDS as readonly string[]).includes(extras.focusTarget.cardKey)) {
      setExpanded((prev) => ({ ...prev, [extras.focusTarget!.cardKey]: true }));
    }
  }, [extras.focusTarget?.nonce, extras.focusTarget?.cardKey]);

  const handleResetDashboardSections = () => {
    const defaults = Object.fromEntries(
      ALL_SECTION_IDS.map((id) => [id, DASHBOARD_SECTION_REGISTRY[id].defaultEnabled])
    ) as Record<DashboardSectionId, boolean>;
    setDashboardSections(defaults);
    saveDashboardSectionsConfig(defaults);
  };

  const handleToggleDashboardSection = (id: DashboardSectionId, checked: boolean) => {
    setDashboardSections((prev) => {
      const updated = { ...prev, [id]: checked };
      saveDashboardSectionsConfig(updated);
      return updated;
    });
  };

  const toggleableSections = ALL_SECTION_IDS.filter(
    (id) => !DASHBOARD_SECTION_REGISTRY[id].alwaysVisible
  );
  const enabledCount = toggleableSections.filter(
    (id) => dashboardSections[id] ?? DASHBOARD_SECTION_REGISTRY[id].defaultEnabled
  ).length;
  const allExpanded = areAllCardsExpanded(expanded, ALL_SECTION_IDS);

  return (
    <div id="settings-dashboard-sections" className="space-y-3" dir="rtl">
      {!embedded && (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
            <Sliders className="w-4.5 h-4.5 text-accent-text" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-text-primary">تخصيص شاشة الرئيسية</h2>
            <p className="text-xs text-text-muted font-medium">
              بدّل المفتاح لإظهار أو إخفاء أي بطاقة، أو اضغط عليها للشرح
            </p>
          </div>
        </div>
      )}

      <SettingGroupToolbar
        title="أقسام الشاشة الرئيسية"
        countLabel={`${toArabicNumbers(enabledCount)} من ${toArabicNumbers(toggleableSections.length)} مفعّلة`}
        allExpanded={allExpanded}
        showEnabledFilter
        onResetSection={handleResetDashboardSections}
        onToggleAll={() => setExpanded(setAllExpandedCards(ALL_SECTION_IDS, !allExpanded))}
      />

      <div className="space-y-2.5">
        {extras.enabledOnly && enabledCount === 0 && (
          <EmptyFilteredGroupNotice onShowAll={() => extras.setEnabledOnly(false)} />
        )}

        {ALL_SECTION_IDS.map((secId) => {
          const sec = DASHBOARD_SECTION_REGISTRY[secId];
          const isEnabled = sec.alwaysVisible ? true : (dashboardSections[secId] ?? sec.defaultEnabled);
          const Icon = SECTION_ICONS[secId];

          return (
            <SettingExpandableCard
              key={secId}
              settingId={`dashboard:${secId}`}
              title={sec.label}
              icon={Icon}
              checked={!sec.alwaysVisible ? isEnabled : undefined}
              onToggle={!sec.alwaysVisible ? (checked) => handleToggleDashboardSection(secId, checked) : undefined}
              toggleAriaLabel={sec.label}
              staticStatusLabel={sec.alwaysVisible ? 'أساسي · مفعّل دائماً' : undefined}
              expanded={expanded[secId]}
              onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, secId))}
              description={sec.description}
            />
          );
        })}
      </div>

      <p className="text-[11px] text-text-muted font-bold flex items-center justify-center gap-1.5 pt-1">
        <Lightbulb className="w-3.5 h-3.5 text-accent-text shrink-0" />
        <span>الأقسام غير المفعّلة لا يتم تحميلها لتوفير السرعة والأداء.</span>
      </p>
    </div>
  );
}
