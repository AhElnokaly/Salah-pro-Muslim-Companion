import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { KhushuMode, setKhushuPluginBridgeForTesting } from '../../services/khushuModePlugin';
import {
  PENDING_MANUAL_RESTORE_BUTTON_LABEL,
  shouldShowPendingManualRestore,
} from '../../hooks/useKhushuMode';

describe('Problem 3: pendingManualRestore exposure and manual restore UI guard', () => {
  afterEach(() => {
    setKhushuPluginBridgeForTesting(null);
  });

  it('shows manual restore action only when inactive and pendingManualRestore is true', () => {
    assert.equal(shouldShowPendingManualRestore(false, true), true);
    assert.equal(shouldShowPendingManualRestore(true, true), false);
    assert.equal(shouldShowPendingManualRestore(false, false), false);
    assert.equal(shouldShowPendingManualRestore(false, undefined), false);
    assert.equal(PENDING_MANUAL_RESTORE_BUTTON_LABEL, 'استعادة صوت الموبايل');
  });

  it('exposes pendingManualRestore from KhushuMode.getStatus bridge', async () => {
    setKhushuPluginBridgeForTesting({
      getStatus: async () => ({
        active: false,
        mode: 'silent',
        durationMinutes: 0,
        remainingSeconds: 0,
        hasPermission: true,
        pendingManualRestore: true,
      }),
    });

    const status = await KhushuMode.getStatus();
    assert.equal(status.active, false);
    assert.equal(status.pendingManualRestore, true);
    assert.equal(shouldShowPendingManualRestore(status.active, status.pendingManualRestore), true);
  });

  it('defaults pendingManualRestore to false on web fallback getStatus', async () => {
    const status = await KhushuMode.getStatus();
    assert.equal(status.pendingManualRestore, false);
  });
});
