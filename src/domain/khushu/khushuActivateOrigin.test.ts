import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { setKhushuPluginBridgeForTesting, KhushuModeType } from '../../services/khushuModePlugin';
import { invokeKhushuPluginActivate } from '../../hooks/useKhushuMode';
import { triggerAutoIqamaKhushu } from './useKhushuAutoScheduler';

describe('Task 10.5 Commit 2: KhushuMode.activate origin regression', () => {
  afterEach(() => {
    setKhushuPluginBridgeForTesting(null);
  });

  it('auto scheduler path sends origin auto_iqama_js to KhushuMode.activate', async () => {
    const capturedCalls: Array<{ mode: KhushuModeType; durationMinutes: number; origin?: string }> = [];
    setKhushuPluginBridgeForTesting({
      activate: async (options) => {
        capturedCalls.push(options);
        return {
          active: true,
          mode: options.mode,
          durationMinutes: options.durationMinutes,
          alreadyActive: false,
        };
      },
    });

    const activated = await triggerAutoIqamaKhushu(
      (durationMinutes, modeOverride, origin) =>
        invokeKhushuPluginActivate({
          mode: modeOverride ?? 'silent',
          durationMinutes: durationMinutes ?? 15,
          origin,
        }).then((res) => res.active),
      20
    );

    assert.equal(activated, true);
    assert.equal(capturedCalls.length, 1);
    assert.equal(capturedCalls[0].origin, 'auto_iqama_js');
    assert.equal(capturedCalls[0].durationMinutes, 20);
  });

  it('manual activation without explicit origin still sends manual_ui to KhushuMode.activate', async () => {
    const capturedCalls: Array<{ mode: KhushuModeType; durationMinutes: number; origin?: string }> = [];
    setKhushuPluginBridgeForTesting({
      activate: async (options) => {
        capturedCalls.push(options);
        return {
          active: true,
          mode: options.mode,
          durationMinutes: options.durationMinutes,
          alreadyActive: false,
        };
      },
    });

    const res = await invokeKhushuPluginActivate({
      mode: 'silent',
      durationMinutes: 15,
    });

    assert.equal(res.active, true);
    assert.equal(capturedCalls.length, 1);
    assert.equal(capturedCalls[0].origin, 'manual_ui');
    assert.equal(capturedCalls[0].durationMinutes, 15);
  });
});
