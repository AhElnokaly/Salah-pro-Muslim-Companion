/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Pin, RotateCcw, Filter, Check, X } from 'lucide-react';
import ToggleSwitch from '../../ui/ToggleSwitch';
import { formatToggleStatus } from '../settingsCardState';
import { useSettingsCardExtras } from '../SettingsContext';
import { shouldShowCardWithFilter } from '../settingsDirectory';

export interface SettingExpandableCardProps {
  /** Concise setting name displayed on the collapsed card row */
  title: string;
  /** Optional short summary of the current value (plain text, e.g. "الهيئة المصرية") */
  valueLabel?: string;
  /** Detailed description shown when the card is expanded */
  description?: React.ReactNode;
  /** Optional leading icon rendered inside a subtle container */
  icon?: React.ElementType;
  /** Optional custom accent class for the icon container */
  iconClassName?: string;
  /** Optional HTML id on the card container for deep-link anchors */
  id?: string;
  /** Optional directory setting ID (e.g. "adhan:autoPlay") enabling pinning & search highlight */
  settingId?: string;
  /** Controlled expanded state */
  expanded?: boolean;
  /** Initial expanded state for uncontrolled usage */
  defaultExpanded?: boolean;
  /** Callback invoked when expanded state changes */
  onExpandedChange?: (expanded: boolean) => void;
  /** Optional boolean toggle rendered directly in the header row */
  checked?: boolean;
  /** Toggle change handler (stops card expand/collapse automatically) */
  onToggle?: (checked: boolean) => void;
  /** Toggle element id for existing automation/labels */
  toggleId?: string;
  /** Custom ARIA label for the toggle switch */
  toggleAriaLabel?: string;
  /** Custom color class for the active toggle switch */
  toggleActiveColor?: string;
  /** Custom labels shown for on/off status when valueLabel is omitted */
  toggleOnLabel?: string;
  toggleOffLabel?: string;
  /** Disable toggle interaction */
  toggleDisabled?: boolean;
  /** Optional quiet trailing status label when a setting is mandatory (no toggle) */
  staticStatusLabel?: string;
  /** Skip enabled-only filtering (e.g., hub instant toggles) */
  ignoreEnabledFilter?: boolean;
  /** Extra interactive controls/explanation rendered inside the expanded panel */
  children?: React.ReactNode;
}

export const SettingExpandableCard: React.FC<SettingExpandableCardProps> = ({
  title,
  valueLabel,
  description,
  icon: Icon,
  iconClassName = 'bg-surface-raised text-accent-text border-line',
  id,
  settingId,
  expanded: controlledExpanded,
  defaultExpanded = false,
  onExpandedChange,
  checked,
  onToggle,
  toggleId,
  toggleAriaLabel,
  toggleActiveColor = 'bg-accent',
  toggleOnLabel = 'مفعّل',
  toggleOffLabel = 'متوقف',
  toggleDisabled = false,
  staticStatusLabel,
  ignoreEnabledFilter = false,
  children,
}) => {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const [isHighlighted, setIsHighlighted] = useState(false);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : internalExpanded;
  const panelId = useId();
  const extras = useSettingsCardExtras();

  const hasToggle = typeof checked === 'boolean' && typeof onToggle === 'function';
  const cardKey = settingId ? settingId.split(':')[1] : undefined;

  useEffect(() => {
    if (!cardKey || !extras.focusTarget || extras.focusTarget.cardKey !== cardKey) return;
    setIsHighlighted(true);
    const scrollTimer = window.setTimeout(() => {
      cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 100);
    const clearTimer = window.setTimeout(() => {
      setIsHighlighted(false);
      extras.onClearFocus();
    }, 2200);
    return () => {
      window.clearTimeout(scrollTimer);
      window.clearTimeout(clearTimer);
    };
  }, [cardKey, extras.focusTarget?.nonce, extras.focusTarget?.cardKey]);

  if (!ignoreEnabledFilter && !shouldShowCardWithFilter(extras.enabledOnly, hasToggle, checked)) {
    return null;
  }

  const isPinned = settingId ? extras.pinnedIds.includes(settingId) : false;
  const pinDisabled = Boolean(settingId && !isPinned && extras.pinnedIds.length >= extras.maxPinned);

  const resolvedValueLabel =
    valueLabel !== undefined
      ? valueLabel
      : hasToggle
      ? formatToggleStatus(checked, toggleOnLabel, toggleOffLabel)
      : undefined;

  const handleToggleExpand = () => {
    const next = !isExpanded;
    if (controlledExpanded === undefined) {
      setInternalExpanded(next);
    }
    onExpandedChange?.(next);
  };

  return (
    <div
      ref={cardRef}
      id={id}
      data-setting-id={settingId}
      className={`rounded-[var(--radius-card)] bg-surface-card border transition-all ${
        isHighlighted
          ? 'border-accent ring-2 ring-accent/40'
          : isExpanded
          ? 'border-accent/40'
          : 'border-line hover:border-accent/25'
      }`}
    >
      {/* Header Row: expand button, pin button, and ToggleSwitch are siblings to avoid nested <button>s */}
      <div className="flex items-center gap-1.5 sm:gap-2 p-3 sm:p-3.5">
        <button
          type="button"
          onClick={handleToggleExpand}
          aria-expanded={isExpanded}
          aria-controls={panelId}
          className="flex-1 min-w-0 min-h-11 flex items-center gap-2.5 sm:gap-3 text-right cursor-pointer rounded-[var(--radius-row)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40"
        >
          {Icon && (
            <span
              className={`w-9 h-9 rounded-[var(--radius-row)] border flex items-center justify-center shrink-0 ${iconClassName}`}
              aria-hidden="true"
            >
              <Icon className="w-4 h-4" />
            </span>
          )}

          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="text-xs sm:text-[13px] font-black text-text-primary leading-snug truncate">
              {title}
            </div>
            {resolvedValueLabel && (
              <div
                className={`text-[11px] font-bold truncate tabular-nums ${
                  hasToggle && checked
                    ? 'text-accent-text'
                    : hasToggle && !checked
                    ? 'text-text-muted'
                    : 'text-text-secondary'
                }`}
              >
                {resolvedValueLabel}
              </div>
            )}
          </div>

          <ChevronDown
            className={`w-4 h-4 text-text-muted shrink-0 transition-transform duration-200 ${
              isExpanded ? 'rotate-180 text-accent-text' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {settingId && (
          <button
            type="button"
            onClick={() => extras.onTogglePin(settingId)}
            aria-pressed={isPinned}
            aria-label={isPinned ? `إلغاء تثبيت ${title} من المفضلة` : `تثبيت ${title} في المفضلة`}
            title={
              isPinned
                ? 'إلغاء التثبيت'
                : pinDisabled
                ? 'الحد الأقصى ٣ إعدادات مثبتة'
                : 'تثبيت في المفضلة'
            }
            className={`w-8 h-8 rounded-[var(--radius-row)] flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
              isPinned
                ? 'bg-gold/15 text-gold-text border border-gold/30'
                : pinDisabled
                ? 'text-text-muted/40 hover:bg-surface-raised'
                : 'text-text-muted hover:text-gold-text hover:bg-surface-raised'
            }`}
          >
            <Pin className={`w-3.5 h-3.5 ${isPinned ? 'fill-current' : ''}`} aria-hidden="true" />
          </button>
        )}

        {hasToggle && (
          <div className="shrink-0 ps-0.5">
            <ToggleSwitch
              id={toggleId}
              checked={checked}
              onChange={onToggle}
              activeColor={toggleActiveColor}
              disabled={toggleDisabled}
              ariaLabel={toggleAriaLabel || title}
            />
          </div>
        )}

        {!hasToggle && staticStatusLabel && !valueLabel && (
          <span className="text-[11px] font-black text-accent-text shrink-0 whitespace-nowrap ps-1">
            {staticStatusLabel}
          </span>
        )}
      </div>

      {/* Expandable Details & Controls Panel */}
      {isExpanded && (
        <div
          id={panelId}
          className="px-3.5 pb-4 pt-3 sm:px-4 border-t border-line space-y-3 hemmaty-page-enter-up"
        >
          {description && (
            <p className="text-xs text-text-secondary leading-relaxed font-medium">
              {description}
            </p>
          )}
          {children}
        </div>
      )}
    </div>
  );
};

interface SettingGroupToolbarProps {
  title: string;
  countLabel?: string;
  allExpanded: boolean;
  onToggleAll: () => void;
  /** Optional filter chip toggle for showing enabled toggles only */
  showEnabledFilter?: boolean;
  /** Optional reset-to-defaults handler for this specific section */
  onResetSection?: () => void;
  /** Optional accessible label for the reset action */
  resetLabel?: string;
}

export const SettingGroupToolbar: React.FC<SettingGroupToolbarProps> = ({
  title,
  countLabel,
  allExpanded,
  onToggleAll,
  showEnabledFilter = false,
  onResetSection,
  resetLabel = 'إعادة الافتراضي',
}) => {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [justReset, setJustReset] = useState(false);
  const extras = useSettingsCardExtras();

  const handleConfirmReset = () => {
    onResetSection?.();
    setConfirmingReset(false);
    setJustReset(true);
    window.setTimeout(() => setJustReset(false), 2000);
  };

  return (
    <div className="space-y-2 px-1">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <h3 className="text-xs font-black text-text-primary truncate">{title}</h3>
          {countLabel && (
            <span className="text-[11px] font-bold text-text-muted tabular-nums whitespace-nowrap">
              · {countLabel}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0 flex-wrap">
          {showEnabledFilter && (
            <button
              type="button"
              onClick={() => extras.setEnabledOnly(!extras.enabledOnly)}
              aria-pressed={extras.enabledOnly}
              className={`min-h-8 px-2.5 py-1 rounded-[var(--radius-row)] text-[11px] font-black transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1 border ${
                extras.enabledOnly
                  ? 'bg-accent text-white border-accent'
                  : 'bg-surface-card text-text-secondary border-line hover:text-text-primary hover:border-accent/35'
              }`}
            >
              <Filter className="w-3 h-3 shrink-0" aria-hidden="true" />
              <span>المفعّلة فقط</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleAll}
            className="min-h-8 px-2.5 py-1 rounded-[var(--radius-row)] text-[11px] font-black text-accent-text hover:bg-accent/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {allExpanded ? 'طي الكل' : 'توسيع الكل'}
          </button>

          {onResetSection && !confirmingReset && (
            <button
              type="button"
              onClick={() => setConfirmingReset(true)}
              aria-label={`${resetLabel} لقسم ${title}`}
              className="min-h-8 px-2 py-1 rounded-[var(--radius-row)] text-[11px] font-bold text-text-muted hover:text-danger hover:bg-danger/10 transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1"
            >
              {justReset ? (
                <>
                  <Check className="w-3 h-3 text-accent-text" aria-hidden="true" />
                  <span className="text-accent-text">تم</span>
                </>
              ) : (
                <>
                  <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">{resetLabel}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {confirmingReset && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2 px-3 py-2 rounded-[var(--radius-row)] bg-danger/10 border border-danger/25 text-xs"
        >
          <span className="font-bold text-text-primary truncate">
            إعادة تعيين «{title}» للوضع الافتراضي؟
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleConfirmReset}
              className="min-h-8 px-2.5 py-1 rounded-[var(--radius-row)] bg-danger text-white text-[11px] font-black cursor-pointer hover:opacity-90 flex items-center gap-1"
            >
              <Check className="w-3 h-3" aria-hidden="true" />
              <span>تأكيد</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="min-h-8 px-2.5 py-1 rounded-[var(--radius-row)] bg-surface-card border border-line text-text-secondary text-[11px] font-bold cursor-pointer hover:text-text-primary flex items-center gap-1"
            >
              <X className="w-3 h-3" aria-hidden="true" />
              <span>إلغاء</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const EmptyFilteredGroupNotice: React.FC<{ onShowAll: () => void }> = ({ onShowAll }) => (
  <div className="p-3.5 rounded-[var(--radius-row)] bg-surface-raised border border-dashed border-line text-center space-y-2">
    <p className="text-xs font-bold text-text-muted">لا توجد إعدادات مفعّلة مطابقة في هذا القسم.</p>
    <button
      type="button"
      onClick={onShowAll}
      className="min-h-8 px-3 py-1 rounded-[var(--radius-row)] bg-surface-card border border-line text-[11px] font-black text-accent-text hover:border-accent/40 cursor-pointer transition-colors"
    >
      إظهار الكل
    </button>
  </div>
);

export default SettingExpandableCard;
