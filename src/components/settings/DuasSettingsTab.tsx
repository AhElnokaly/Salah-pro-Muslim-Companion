import React from 'react';
import { Heart, Plus, Trash2 } from 'lucide-react';
import { CustomDua } from '../../types';
import { safeUUID } from '../../utils/uuid';

interface DuasSettingsTabProps {
  customDuas: CustomDua[];
  setCustomDuas: React.Dispatch<React.SetStateAction<CustomDua[]>>;
  embedded?: boolean;
}

export default function DuasSettingsTab({
  customDuas,
  setCustomDuas,
  embedded = false,
}: DuasSettingsTabProps) {
  return (
    <div id="settings-custom-duas" className="space-y-4" dir="rtl">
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

      {/* Add Custom Dua Form */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <h3 className="text-sm font-black text-text-primary">حفظ دعاء مخصص وجديد</h3>

        <div className="space-y-3">
          <textarea
            id="new-dua-textarea"
            rows={3}
            placeholder="اكتب دعاءك هنا بصدق وإخلاص (مثال: اللهم آتنا في الدنيا حسنة وفي الآخرة حسنة وقنا عذاب النار)..."
            className="w-full bg-surface-raised border border-line text-text-primary rounded-[var(--radius-row)] p-3.5 text-xs font-bold leading-relaxed outline-none focus:ring-2 focus:ring-accent/40 placeholder:text-text-muted"
          />

          <div className="flex items-center justify-between gap-3 pt-1 flex-wrap">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-text-secondary">
              <input
                type="checkbox"
                id="new-dua-show-home"
                defaultChecked
                className="w-4 h-4 accent-accent border-line rounded cursor-pointer"
              />
              <span>عرض هذا الدعاء في الشاشة الرئيسية</span>
            </label>

            <button
              type="button"
              onClick={() => {
                const txtEl = document.getElementById('new-dua-textarea') as HTMLTextAreaElement;
                const checkEl = document.getElementById('new-dua-show-home') as HTMLInputElement;
                if (txtEl && txtEl.value.trim()) {
                  const newDua: CustomDua = {
                    id: safeUUID(),
                    text: txtEl.value.trim(),
                    showOnHome: checkEl ? checkEl.checked : true,
                    order: customDuas.length,
                  };
                  setCustomDuas((prev) => [...prev, newDua]);
                  txtEl.value = '';
                }
              }}
              className="min-h-11 py-2.5 px-5 bg-accent hover:bg-accent/90 text-white font-black rounded-[var(--radius-row)] text-xs transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>حفظ الدعاء</span>
            </button>
          </div>
        </div>
      </div>

      {/* List of Custom Duas */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <h3 className="text-sm font-black text-text-primary">أدعيتك المخصصة والخاصة</h3>

        {customDuas.length === 0 ? (
          <p className="text-xs text-text-muted text-center py-6 font-semibold">
            لا يوجد أي دعاء مخصص حتى الآن. أضف دعاءك الأول بالأعلى.
          </p>
        ) : (
          <div className="space-y-3">
            {customDuas.map((dua) => (
              <div
                key={dua.id}
                className="p-3.5 bg-surface-raised rounded-[var(--radius-row)] border border-line space-y-3"
              >
                <p className="text-xs font-bold text-text-primary leading-relaxed whitespace-pre-line text-right">
                  {dua.text}
                </p>
                <div className="flex items-center justify-between border-t border-line pt-2.5 text-xs gap-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-text-secondary font-bold">
                    <input
                      type="checkbox"
                      checked={dua.showOnHome}
                      onChange={(e) => {
                        setCustomDuas((prev) =>
                          prev.map((d) => (d.id === dua.id ? { ...d, showOnHome: e.target.checked } : d))
                        );
                      }}
                      className="w-4 h-4 accent-accent border-line rounded cursor-pointer"
                    />
                    <span>عرض على لوحة التحكم</span>
                  </label>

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
      </div>
    </div>
  );
}
