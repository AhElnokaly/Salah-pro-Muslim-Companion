/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface ExpandableCardProps {
  key?: string | number;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  defaultExpanded?: boolean;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}

export default function ExpandableCard({
  title,
  subtitle,
  icon,
  defaultExpanded = false,
  headerAction,
  children,
  className = '',
}: ExpandableCardProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <div
      className={`bg-surface-card border border-line rounded-[var(--radius-card)] transition-all duration-300 overflow-hidden shadow-sm ${className}`}
    >
      <div
        onClick={() => setIsExpanded(!isExpanded)}
        className="p-4 flex items-center justify-between cursor-pointer hover:bg-surface-raised/60 transition-colors select-none"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {icon && (
            <div className="w-9 h-9 rounded-[var(--radius-row)] bg-accent/15 text-accent-text flex items-center justify-center shrink-0">
              {icon}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="font-bold text-sm sm:text-base text-text-primary truncate">
              {title}
            </div>
            {subtitle && (
              <div className="text-xs text-text-muted mt-0.5 truncate">
                {subtitle}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 me-1">
          {headerAction && (
            <div onClick={(e) => e.stopPropagation()}>{headerAction}</div>
          )}
          <div
            className={`p-1.5 rounded-full text-text-muted hover:text-text-primary transition-transform duration-300 ${
              isExpanded ? 'rotate-180 bg-surface-raised' : ''
            }`}
          >
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 pt-1 border-t border-line">
          {children}
        </div>
      )}
    </div>
  );
}
