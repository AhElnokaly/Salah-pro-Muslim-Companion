/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, X, Search, ChevronLeft, Sparkles, Compass, BookOpen, Moon, Smartphone } from 'lucide-react';
import { ALL_FEATURES } from '../../data/featureDiscoveryData';
import { toArabicNumbers } from '../../utils/hijri';

interface FullCatalogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectFeature: (id: string, subTab?: string) => void;
}

const CATEGORY_TABS = [
  { id: 'all', label: 'الكل', icon: Sparkles },
  { id: 'salah', label: 'الصلاة', icon: Compass },
  { id: 'quran', label: 'القرآن', icon: BookOpen },
  { id: 'fasting', label: 'القيام', icon: Moon },
  { id: 'services', label: 'خدمات', icon: Smartphone },
];

export const FullCatalogModal: React.FC<FullCatalogModalProps> = ({
  isOpen,
  onClose,
  onSelectFeature,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const filteredFeatures = ALL_FEATURES.filter((f) => {
    const matchesCategory = activeCategory === 'all' || f.category === activeCategory;
    const matchesSearch =
      !searchQuery ||
      f.title.includes(searchQuery) ||
      f.subtitle.includes(searchQuery) ||
      f.categoryLabel.includes(searchQuery);
    return matchesCategory && matchesSearch;
  });

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          role="dialog"
          aria-modal="true"
          aria-label="دليل جميع مزايا تطبيق هِمَّتِي"
          className="bg-surface-card w-full max-w-2xl max-h-[85vh] rounded-[var(--radius-card)] border border-line shadow-2xl flex flex-col overflow-hidden text-right"
        >
          {/* Modal Header */}
          <div className="p-4 sm:p-5 border-b border-line flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="p-2.5 bg-accent/15 text-accent-text border border-accent/25 rounded-[var(--radius-row)] shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-black text-text-primary truncate">
                  دليل جميع مزايا تطبيق هِمَّتِي
                </h3>
                <p className="text-xs text-text-muted font-medium tabular-nums">
                  {toArabicNumbers(ALL_FEATURES.length)} أدوات وخدمات متكاملة
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="min-h-10 min-w-10 p-2 rounded-[var(--radius-row)] bg-surface-raised border border-line text-text-secondary hover:text-text-primary transition-colors cursor-pointer flex items-center justify-center shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
            {/* Search & Categories */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {CATEGORY_TABS.map((cat) => {
                  const CatIcon = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`min-h-9 py-1.5 px-3 rounded-[var(--radius-row)] text-xs font-bold transition-colors cursor-pointer shrink-0 border flex items-center gap-1.5 whitespace-nowrap ${
                        activeCategory === cat.id
                          ? 'bg-accent text-white border-accent'
                          : 'bg-surface-raised text-text-secondary border-line hover:text-text-primary'
                      }`}
                    >
                      <CatIcon className="w-3.5 h-3.5 shrink-0" />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative shrink-0 sm:w-52">
                <Search className="w-4 h-4 text-text-muted absolute end-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="ابحث عن ميزة..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full min-h-9 bg-surface-raised border border-line text-text-primary rounded-[var(--radius-row)] pe-9 ps-3 py-1.5 text-xs font-semibold focus:outline-none focus:border-accent"
                />
              </div>
            </div>

            {/* Features Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredFeatures.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.id + (item.subTab || '')}
                    className="bg-surface-raised rounded-[var(--radius-row)] p-3.5 border border-line flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <div className={`p-2 bg-gradient-to-br ${item.gradient} text-white rounded-xl shrink-0`}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <h4 className="text-xs font-black text-text-primary truncate">
                            {item.title}
                          </h4>
                        </div>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${item.badgeColor}`}>
                          {item.badge}
                        </span>
                      </div>
                      <p className="text-xs text-text-secondary font-medium leading-snug">
                        {item.subtitle}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectFeature(item.id, item.subTab);
                      }}
                      className="w-full min-h-9 py-1.5 px-3 bg-surface-card hover:bg-accent hover:text-white text-text-primary border border-line hover:border-accent font-bold text-xs rounded-[var(--radius-row)] transition-colors cursor-pointer flex items-center justify-center gap-1"
                    >
                      <span>فتح وتجربة الميزة</span>
                      <ChevronLeft className="w-3.5 h-3.5 shrink-0" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default FullCatalogModal;
