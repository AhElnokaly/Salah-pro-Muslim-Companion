/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Sparkles,
  Bot,
  Send,
  Plus,
  Clock,
  Compass,
  Zap,
  BookmarkCheck,
  ChevronLeft,
  Bell,
  BookOpen,
  Landmark,
  Shield,
  Heart,
  Leaf,
  Moon,
  Home,
  Award,
  Check,
  Stethoscope,
} from 'lucide-react';
import {
  SITUATIONAL_CATEGORIES,
  getSmartAdhkarSuggestions,
  generateLocalCustomSuggestion,
  SmartDhikrRecommendation,
  getSmartAppRecommendations,
  SmartAppRecommendation,
} from '../utils/smartAdhkarEngine';
import { toArabicNumbers } from '../utils/hijri';

interface SmartAdhkarSuggestionsProps {
  onAddToCustomTasbeeh?: (text: string) => void;
  onNavigateTab?: (tab: string) => void;
  onOpenNotificationsModal?: () => void;
  completedStationsCount?: number;
  activePrayerName?: string;
  isPushGranted?: boolean;
}

const renderCategoryIcon = (key: string, className = 'w-4 h-4 shrink-0') => {
  switch (key) {
    case 'tranquility':
      return <Heart className={className} />;
    case 'rizq':
      return <Leaf className={className} />;
    case 'relief':
      return <Zap className={className} />;
    case 'forgiveness':
      return <Sparkles className={className} />;
    case 'protection':
      return <Shield className={className} />;
    case 'healing':
      return <Stethoscope className={className} />;
    case 'friday':
      return <Landmark className={className} />;
    case 'sleep':
      return <Moon className={className} />;
    case 'family':
      return <Home className={className} />;
    case 'gratitude':
      return <Award className={className} />;
    default:
      return <Sparkles className={className} />;
  }
};

const renderRecIcon = (rec: SmartAppRecommendation) => {
  switch (rec.category) {
    case 'notification':
      return <Bell className="w-5 h-5 text-gold-text" />;
    case 'quran':
      return <BookOpen className="w-5 h-5 text-worship-quran" />;
    case 'prayer':
      return <Landmark className="w-5 h-5 text-accent-text" />;
    default:
      return <Sparkles className="w-5 h-5 text-info" />;
  }
};

export default function SmartAdhkarSuggestions({
  onAddToCustomTasbeeh,
  onNavigateTab,
  onOpenNotificationsModal,
  completedStationsCount = 0,
  activePrayerName = 'الظهر',
  isPushGranted = false,
}: SmartAdhkarSuggestionsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('tranquility');
  const [customInput, setCustomInput] = useState<string>('');
  const [suggestionsList, setSuggestionsList] = useState<SmartDhikrRecommendation[]>(() =>
    getSmartAdhkarSuggestions('tranquility')
  );

  const [counterState, setCounterState] = useState<Record<string, number>>({});
  const [savedItems, setSavedItems] = useState<Set<string>>(new Set());

  const appRecommendations = getSmartAppRecommendations(
    completedStationsCount,
    activePrayerName,
    isPushGranted
  );

  const handleSelectCategory = (catId: string) => {
    setSelectedCategory(catId);
    setSuggestionsList(getSmartAdhkarSuggestions(catId));
  };

  const handleGenerateLocalSuggestions = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customInput.trim()) return;
    const results = generateLocalCustomSuggestion(customInput);
    setSuggestionsList(results);
  };

  const handleIncrementCount = (id: string, goal: number) => {
    setCounterState((prev) => {
      const curr = prev[id] || 0;
      const next = curr + 1;

      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
          navigator.vibrate(next >= goal ? [40, 60, 80] : 12);
        } catch {}
      }

      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (AudioContextClass) {
          const ctx = new AudioContextClass();
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.type = 'sine';
          osc.frequency.setValueAtTime(600, ctx.currentTime);
          gain.gain.setValueAtTime(0.03, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
          osc.start();
          osc.stop(ctx.currentTime + 0.1);
        }
      } catch {}

      return { ...prev, [id]: next >= goal ? goal : next };
    });
  };

  const handleSaveToTasbeeh = (item: SmartDhikrRecommendation) => {
    if (onAddToCustomTasbeeh) {
      onAddToCustomTasbeeh(item.text);
    }
    setSavedItems((prev) => new Set(prev).add(item.id));
  };

  const handleAppRecommendationClick = (rec: SmartAppRecommendation) => {
    if (rec.targetAction === 'open_notifications_modal') {
      if (onOpenNotificationsModal) {
        onOpenNotificationsModal();
      } else {
        window.dispatchEvent(
          new CustomEvent('change-settings-subtab', {
            detail: { subTab: 'smartNotifications' },
          })
        );
      }
    } else if (rec.targetAction === 'open_prayer_settings') {
      window.dispatchEvent(new CustomEvent('open-prayer-settings'));
    } else if (rec.targetTab && onNavigateTab) {
      onNavigateTab(rec.targetTab);
    }
  };

  return (
    <div className="space-y-5 text-right" dir="rtl">
      {/* HEADER CARD */}
      <div className="p-5 sm:p-6 bg-surface-card rounded-[var(--radius-card)] border border-line space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-gold-text">
          <Sparkles className="w-4 h-4 shrink-0" />
          <span>المستشار الإيماني المباشر • يعمل بدون إنترنت</span>
        </div>

        <h2 className="text-lg sm:text-xl font-black text-text-primary">
          اقتراحات وتوصيات مخصصة لحالتك الإيمانية
        </h2>

        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed max-w-2xl">
          اختر غايتك أو اكتب شعورك وحالتك الحالية لترشيح الأذكار والأدعية المأثورة المناسبة بفضلها الصحيح من السُنّة فوراً.
        </p>
      </div>

      {/* SECTION 1: SMART APP RECOMMENDATIONS */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-4">
        <div className="flex items-center justify-between border-b border-line pb-3 gap-2">
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-gold-text shrink-0" />
            <h3 className="text-sm sm:text-base font-black text-text-primary">
              توصيات واقتراحات يومك الإيماني
            </h3>
          </div>
          <span className="text-[11px] text-text-muted font-bold whitespace-nowrap shrink-0">
            تحديث تلقائي
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {appRecommendations.map((rec) => (
            <div
              key={rec.id}
              className="p-4 bg-surface-raised rounded-[var(--radius-row)] border border-line flex flex-col justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-[var(--radius-row)] bg-surface-card border border-line flex items-center justify-center shrink-0">
                  {renderRecIcon(rec)}
                </div>
                <div className="space-y-1 min-w-0">
                  <h4 className="text-xs font-black text-text-primary leading-snug">
                    {rec.title}
                  </h4>
                  <p className="text-[11px] text-text-secondary leading-relaxed">
                    {rec.description}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleAppRecommendationClick(rec)}
                className="w-full min-h-11 py-2.5 px-3 bg-accent hover:bg-accent/90 text-white font-black text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <span>{rec.actionText}</span>
                <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: SMART ADHKAR SEARCH & SITUATIONAL SELECTOR */}
      <div className="bg-surface-card rounded-[var(--radius-card)] p-4 sm:p-5 border border-line space-y-5">
        <form onSubmit={handleGenerateLocalSuggestions} className="space-y-2.5">
          <label className="text-xs font-black text-text-primary flex items-center gap-1.5">
            <Bot className="w-4 h-4 text-accent-text shrink-0" />
            <span>اكتب شعورك أو غايتك الآن لاقتراح الأذكار المناسبة:</span>
          </label>

          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              placeholder="مثال: أشعر بضيق أو قلق، امتحان ومذاكرة، طلب رزق وبركة، شفاء مريض..."
              className="flex-1 min-h-11 px-4 py-2.5 rounded-[var(--radius-row)] bg-surface-raised border border-line text-xs font-bold text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-2 focus:ring-accent"
            />
            <button
              type="submit"
              disabled={!customInput.trim()}
              className="min-h-11 px-5 py-2.5 bg-accent hover:bg-accent/90 disabled:opacity-50 text-white font-black rounded-[var(--radius-row)] text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors shrink-0 whitespace-nowrap"
            >
              <Send className="w-4 h-4 shrink-0" />
              <span>تحليل واقتراح</span>
            </button>
          </div>
        </form>

        {/* Situational Categories */}
        <div className="space-y-2.5 pt-3 border-t border-line">
          <span className="text-xs font-bold text-text-secondary block">
            أو اختر الفئة أو الغاية الإيمانية المباشرة:
          </span>

          <div className="flex flex-wrap gap-2">
            {SITUATIONAL_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleSelectCategory(cat.id)}
                  className={`min-h-10 py-2 px-3.5 rounded-[var(--radius-row)] text-xs font-black transition-colors flex items-center gap-1.5 cursor-pointer border whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-accent text-white border-accent'
                      : 'bg-surface-raised text-text-secondary border-line hover:text-text-primary hover:bg-surface-page'
                  }`}
                >
                  {renderCategoryIcon(cat.id)}
                  <span>{cat.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RECOMMENDED ADHKAR CARDS */}
        <div className="space-y-4 pt-3 border-t border-line">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-black text-text-primary flex items-center gap-2">
              <Compass className="w-4 h-4 text-accent-text shrink-0" />
              <span>الأذكار المقترحة المناسبة ({toArabicNumbers(suggestionsList.length)} أذكار)</span>
            </h4>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {suggestionsList.map((item) => {
              const currentCount = counterState[item.id] || 0;
              const isDone = currentCount >= item.recommendedCount;
              const isSaved = savedItems.has(item.id);

              return (
                <div
                  key={item.id}
                  className={`p-4 sm:p-5 rounded-[var(--radius-card)] border transition-colors space-y-4 text-right ${
                    isDone
                      ? 'bg-accent/10 border-accent/30'
                      : 'bg-surface-raised border-line'
                  }`}
                >
                  {/* Category & Time Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2.5">
                    <span className="text-xs font-black text-info flex items-center gap-1.5">
                      {renderCategoryIcon(item.categoryIcon || 'tranquility', 'w-3.5 h-3.5 shrink-0')}
                      <span>{item.categoryName}</span>
                    </span>

                    <span className="text-[11px] font-bold text-gold-text flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.bestTime}</span>
                    </span>
                  </div>

                  {/* Dhikr Arabic Text */}
                  <p className="text-base md:text-lg font-black text-text-primary leading-relaxed text-center py-2 select-text">
                    {item.text}
                  </p>

                  {/* Virtue Box */}
                  <div className="p-3.5 bg-surface-card rounded-[var(--radius-row)] border border-line text-xs text-text-secondary leading-relaxed flex items-start gap-2">
                    <Sparkles className="w-4 h-4 text-gold-text shrink-0 mt-0.5" />
                    <div>
                      <span className="font-black text-gold-text block mb-0.5">الفضل والحديث الأصيل:</span>
                      <span>{item.reward}</span>
                    </div>
                  </div>

                  {/* Actions & Counter */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => handleSaveToTasbeeh(item)}
                      disabled={isSaved}
                      className={`min-h-10 py-2 px-3.5 rounded-[var(--radius-row)] text-xs font-bold transition-colors flex items-center gap-1.5 cursor-pointer border whitespace-nowrap shrink-0 ${
                        isSaved
                          ? 'bg-accent/10 text-accent-text border-accent/25'
                          : 'bg-surface-card text-text-primary hover:bg-surface-page border-line'
                      }`}
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-4 h-4 text-accent-text shrink-0" />
                      ) : (
                        <Plus className="w-4 h-4 shrink-0" />
                      )}
                      <span>{isSaved ? 'تمت الإضافة للمسبحة' : 'أضف لمسبحتي المخصصة'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleIncrementCount(item.id, item.recommendedCount)}
                      className={`min-h-11 py-2.5 px-5 rounded-[var(--radius-row)] font-black text-xs transition-colors cursor-pointer flex items-center gap-2 whitespace-nowrap shrink-0 tabular-nums ${
                        isDone
                          ? 'bg-accent text-white'
                          : 'bg-info hover:bg-info/90 text-white'
                      }`}
                    >
                      {isDone && <Check className="w-4 h-4 shrink-0" />}
                      <span>
                        {isDone
                          ? 'مكتمل بنجاح'
                          : `تسبيح مباشر (${toArabicNumbers(currentCount)} / ${toArabicNumbers(item.recommendedCount)})`}
                      </span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
