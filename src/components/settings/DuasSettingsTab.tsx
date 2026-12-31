import React, { useEffect, useState } from 'react';
import { Heart, Plus, Trash2, BookHeart } from 'lucide-react';
import { CustomDua } from '../../types';
import { safeUUID } from '../../utils/uuid';
import { toArabicNumbers } from '../../utils/hijri';
import ToggleSwitch from '../ui/ToggleSwitch';
import { SettingExpandableCard, SettingGroupToolbar } from './ui/SettingExpandableCard';
import { useSettingsCardExtras } from './SettingsContext';
import {
  areAllCardsExpanded,
  createInitialExpandedState,
  setAllExpandedCards,
  toggleExpandedCard,
} from './settingsCardState';

interface DuasSettingsTabProps {
  customDuas: CustomDua[];
  setCustomDuas: React.Dispatch<React.SetStateAction<CustomDua[]>>;
  embedded?: boolean;
}

const DUA_KEYS = ['addDua', 'savedDuas'] as const;

export default function DuasSettingsTab({
  customDuas,
  setCustomDuas,
  embedded = false,
}: DuasSettingsTabProps) {
  const [expanded, setExpanded] = useState(() => createInitialExpandedState(DUA_KEYS));
  const extras = useSettingsCardExtras();
  const [newDuaText, setNewDuaText] = useState('');
  const [showOnHomeDefault, setShowOnHomeDefault] = useState(true);

  useEffect(() => {
    if (!extras.focusTarget) return;
    if ((DUA_KEYS as readonly string[]).includes(extras.focusTarget.cardKey)) {
      setExpanded((prev) => ({ ...prev, [extras.focusTarget!.cardKey]: true }));
    }
  }, [extras.focusTarget?.nonce, extras.focusTarget?.cardKey]);

  const allExpanded = areAllCardsExpanded(expanded, DUA_KEYS);

  return (
    <div id="settings-custom-duas" className="space-y-3" dir="rtl">
      {!embedded && (
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/10 border border-accent/20 flex items-center justify-center shrink-0">
            <Heart className="w-4.5 h-4.5 text-accent-text" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-black text-text-primary">الأدعية المخصصة المحفوظة</h2>
            <p className="text-xs text-text-muted font-medium">إضافة وإدارة أدعيتك الشخصية لعرضها في الواجهة الرئيسية</p>
          </div>
        </div>
      )}

      <SettingGroupToolbar
        title="الأدعية المخصصة"
        countLabel={`${toArabicNumbers(customDuas.length)} أدعية محفوظة`}
        allExpanded={allExpanded}
        onToggleAll={() => setExpanded(setAllExpandedCards(DUA_KEYS, !allExpanded))}
      />

      <div className="space-y-2.5">
        {/* 1. Add Custom Dua Form */}
        <SettingExpandableCard
          title="إضافة دعاء مخصص جديد"
          settingId="duas:addDua"
          valueLabel="اكتب دعاءك واعرضه في الرئيسية"
          icon={Plus}
          expanded={expanded.addDua}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'addDua'))}
          description="أضف أدعيتك الخاصة أو ما تحب المداومة عليه لتظهر لك في لوحة التحكم الرئيسية."
        >
          <div className="space-y-3">
            <textarea
              id="new-dua-textarea"
              rows={3}
              value={newDuaText}
              onChange={(e) => setNewDuaText(e.target.value)}
              placeholder="اكتب دعاءك هنا (مثال: اللهم آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار)..."
              className="w-full bg-surface-raised border border-line text-text-primary rounded-[var(--radius-row)] p-3.5 text-xs font-bold leading-relaxed outline-none focus:ring-2 focus:ring-accent/40 placeholder:text-text-muted"
            />

            <div className="flex items-center justify-between gap-3 pt-1 flex-wrap">
              <div className="flex items-center gap-2.5 text-xs font-bold text-text-secondary">
                <ToggleSwitch
                  id="new-dua-show-home"
                  checked={showOnHomeDefault}
                  onChange={setShowOnHomeDefault}
                  size="sm"
                  ariaLabel="عرض هذا الدعاء في الشاشة الرئيسية"
                />
                <span>عرض في الشاشة الرئيسية</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (newDuaText.trim()) {
                    const newDua: CustomDua = {
                      id: safeUUID(),
                      text: newDuaText.trim(),
                      showOnHome: showOnHomeDefault,
                      order: customDuas.length,
                    };
                    setCustomDuas((prev) => [...prev, newDua]);
                    setNewDuaText('');
                    setExpanded((prev) => ({ ...prev, savedDuas: true }));
                  }
                }}
                className="min-h-11 py-2.5 px-5 bg-accent hover:bg-accent/90 text-white font-black rounded-[var(--radius-row)] text-xs transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>حفظ الدعاء</span>
              </button>
            </div>
          </div>
        </SettingExpandableCard>

        {/* 2. List of Saved Duas */}
        <SettingExpandableCard
          title="قائمة أدعيتك المحفوظة"
          settingId="duas:savedDuas"
          valueLabel={
            customDuas.length === 0
              ? 'لا توجد أدعية محفوظة بعد'
              : `${toArabicNumbers(customDuas.filter((d) => d.showOnHome).length)} من ${toArabicNumbers(customDuas.length)} معروضة في الرئيسية`
          }
          icon={BookHeart}
          expanded={expanded.savedDuas}
          onExpandedChange={() => setExpanded((prev) => toggleExpandedCard(prev, 'savedDuas'))}
          description="تحكّم في عرض كل دعاء على لوحة التحكم الرئيسية أو احذفه في أي وقت."
        >
          {customDuas.length === 0 ? (
            <p className="text-xs text-text-muted text-center py-4 font-semibold">
              لا يوجد أي دعاء مخصص حتى الآن. أضف دعاءك الأول من البطاقة بالأعلى.
            </p>
          ) : (
            <div className="space-y-2.5">
              {customDuas.map((dua) => (
                <div
                  key={dua.id}
                  className="p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-2.5"
                >
                  <p className="text-xs font-bold text-text-primary leading-relaxed whitespace-pre-line text-right">
                    {dua.text}
                  </p>
                  <div className="flex items-center justify-between border-t border-line pt-2.5 text-xs gap-2">
                    <div className="flex items-center gap-2 text-xs text-text-secondary font-bold">
                      <ToggleSwitch
                        checked={dua.showOnHome}
                        onChange={(checked) => {
                          setCustomDuas((prev) =>
                            prev.map((d) => (d.id === dua.id ? { ...d, showOnHome: checked } : d))
                          );
                        }}
                        size="sm"
                        ariaLabel={`عرض الدعاء في الرئيسية`}
                      />
                      <span>عرض في الرئيسية</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setCustomDuas((prev) => prev.filter((d) => d.id !== dua.id));
                      }}
                      className="min-h-9 px-2 text-danger hover:bg-danger/10 rounded-[var(--radius-row)] font-black flex items-center gap-1 cursor-pointer text-xs transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>حذف</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </SettingExpandableCard>
      </div>
    </div>
  );
}
