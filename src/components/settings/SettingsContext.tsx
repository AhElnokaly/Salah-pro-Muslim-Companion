/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext } from 'react';
import { MAX_PINNED_SETTINGS } from './settingsDirectory';

export interface SettingsFocusTarget {
  cardKey: string;
  nonce: number;
}

export interface SettingsContextValue {
  pinnedIds: readonly string[];
  onTogglePin: (settingId: string) => void;
  enabledOnly: boolean;
  setEnabledOnly: (next: boolean) => void;
  focusTarget: SettingsFocusTarget | null;
  onClearFocus: () => void;
  maxPinned: number;
}

const DEFAULT_VALUE: SettingsContextValue = {
  pinnedIds: [],
  onTogglePin: () => {},
  enabledOnly: false,
  setEnabledOnly: () => {},
  focusTarget: null,
  onClearFocus: () => {},
  maxPinned: MAX_PINNED_SETTINGS,
};

const SettingsContext = createContext<SettingsContextValue>(DEFAULT_VALUE);

export const SettingsProvider: React.FC<{
  value: SettingsContextValue;
  children: React.ReactNode;
}> = ({ value, children }) => (
  <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>
);

export function useSettingsCardExtras(): SettingsContextValue {
  return useContext(SettingsContext);
}
