/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { registerPlugin } from '@capacitor/core';
import { safeGetJSON, safeSetJSON } from '../utils/storage';

export type KhushuModeType = 'silent' | 'dnd';

export interface KhushuStatusResult {
  active: boolean;
  mode: KhushuModeType;
  durationMinutes: number;
  remainingSeconds: number;
  hasPermission: boolean;
  activatedAt?: number;
  hasPendingRestoreAlarm?: boolean;
  ringerMode?: number;
  interruptionFilter?: number;
}

export interface KhushuDeactivateResult {
  active: boolean;
  executed?: boolean;
  verified?: boolean;
  ringerMode?: number;
  interruptionFilter?: number;
  requestedRinger?: number;
  requestedFilter?: number;
  pendingManualRestore?: boolean;
  ringerStatus?: string;
  filterStatus?: string;
  reason?: string;
}

export interface KhushuModePluginInterface {
  checkPermission(): Promise<{ granted: boolean }>;
  requestPermission(): Promise<{ requested: boolean }>;
  activate(options: { mode: KhushuModeType; durationMinutes: number; origin?: string }): Promise<{
    active: boolean;
    mode: KhushuModeType;
    durationMinutes: number;
    alreadyActive?: boolean;
  }>;
  deactivate(): Promise<KhushuDeactivateResult>;
  getStatus(): Promise<KhushuStatusResult>;
}

let khushuPluginBridgeForTesting: Partial<KhushuModePluginInterface> | null = null;
export function setKhushuPluginBridgeForTesting(bridge: Partial<KhushuModePluginInterface> | null): void {
  khushuPluginBridgeForTesting = bridge;
}

// Fallback implementation for web preview environments
class KhushuModeWebFallback implements KhushuModePluginInterface {
  private STORAGE_KEY = 'hemmaty_khushu_web_state';

  private getState(): {
    active: boolean;
    mode: KhushuModeType;
    durationMinutes: number;
    activatedAt: number;
  } {
    return safeGetJSON(this.STORAGE_KEY, {
      active: false,
      mode: 'silent' as KhushuModeType,
      durationMinutes: 30,
      activatedAt: 0,
    });
  }

  async checkPermission(): Promise<{ granted: boolean }> {
    if (khushuPluginBridgeForTesting?.checkPermission) {
      return khushuPluginBridgeForTesting.checkPermission();
    }
    return { granted: true };
  }

  async requestPermission(): Promise<{ requested: boolean }> {
    if (khushuPluginBridgeForTesting?.requestPermission) {
      return khushuPluginBridgeForTesting.requestPermission();
    }
    return { requested: true };
  }

  async activate(options: { mode: KhushuModeType; durationMinutes: number; origin?: string }): Promise<{
    active: boolean;
    mode: KhushuModeType;
    durationMinutes: number;
    alreadyActive?: boolean;
  }> {
    if (khushuPluginBridgeForTesting?.activate) {
      return khushuPluginBridgeForTesting.activate(options);
    }
    const state = this.getState();
    if (state.active && state.activatedAt > 0) {
      return {
        active: true,
        mode: state.mode,
        durationMinutes: state.durationMinutes,
        alreadyActive: true,
      };
    }
    const newState = {
      active: true,
      mode: options.mode || 'silent',
      durationMinutes: options.durationMinutes || 30,
      activatedAt: Date.now(),
    };
    safeSetJSON(this.STORAGE_KEY, newState);
    return {
      active: true,
      mode: newState.mode,
      durationMinutes: newState.durationMinutes,
      alreadyActive: false,
    };
  }

  async deactivate(): Promise<KhushuDeactivateResult> {
    if (khushuPluginBridgeForTesting?.deactivate) {
      return khushuPluginBridgeForTesting.deactivate();
    }
    const state = this.getState();
    state.active = false;
    state.activatedAt = 0;
    safeSetJSON(this.STORAGE_KEY, state);
    return { active: false, executed: true, verified: true };
  }

  async getStatus(): Promise<KhushuStatusResult> {
    if (khushuPluginBridgeForTesting?.getStatus) {
      return khushuPluginBridgeForTesting.getStatus();
    }
    const state = this.getState();
    let remainingSeconds = 0;
    if (state.active && state.activatedAt > 0) {
      const elapsedMs = Date.now() - state.activatedAt;
      const totalMs = state.durationMinutes * 60 * 1000;
      const leftMs = totalMs - elapsedMs;
      remainingSeconds = leftMs > 0 ? Math.floor(leftMs / 1000) : 0;
      if (leftMs <= 0) {
        state.active = false;
        safeSetJSON(this.STORAGE_KEY, state);
      }
    }

    const isActive = state.active && remainingSeconds > 0;
    return {
      active: isActive,
      mode: state.mode,
      durationMinutes: state.durationMinutes,
      remainingSeconds,
      hasPermission: true,
      activatedAt: state.activatedAt,
      hasPendingRestoreAlarm: isActive,
      ringerMode: isActive ? 0 : 2,
      interruptionFilter: isActive ? (state.mode === 'dnd' ? 4 : 1) : 1,
    };
  }
}

export const KhushuMode = registerPlugin<KhushuModePluginInterface>('KhushuMode', {
  web: () => new KhushuModeWebFallback(),
});
