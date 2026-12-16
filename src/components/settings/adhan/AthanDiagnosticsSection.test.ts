import { describe, test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  getFireEventPresentation,
  toggleRingCoordinatorAndReschedule,
} from './AthanDiagnosticsSection';
import { setAthanPluginBridgeForTesting } from '../../../services/athanAlarmPlugin';

describe('getFireEventPresentation (Commit 4a-3)', () => {
  test('played renders success green badge and تم التشغيل', () => {
    const res = getFireEventPresentation('played');
    assert.equal(res.label, 'تم التشغيل');
    assert.equal(res.exportLabel, 'تم التشغيل (PLAYED)');
    assert.equal(res.badgeClass, 'text-accent-text bg-accent/10');
    assert.equal(res.icon, 'check');
  });

  test('skipped renders danger badge and تم التخطي', () => {
    const res = getFireEventPresentation('skipped');
    assert.equal(res.label, 'تم التخطي');
    assert.equal(res.exportLabel, 'تم التخطي (SKIPPED)');
    assert.equal(res.badgeClass, 'text-danger bg-danger/10');
    assert.equal(res.icon, 'error');
  });

  test('ring_enqueued renders info badge (non-danger) and تم التمرير للمنسق', () => {
    const res = getFireEventPresentation('ring_enqueued');
    assert.equal(res.label, 'تم التمرير للمنسق');
    assert.equal(res.exportLabel, 'تم التمرير للمنسق (RING_ENQUEUED)');
    assert.equal(res.badgeClass, 'text-info bg-info/10');
    assert.ok(!res.badgeClass.includes('danger'));
    assert.equal(res.icon, 'check');
  });

  test('ring_enqueue_failed renders gold warning badge (non-danger) and فشل المنسق، رجع للمسار القديم', () => {
    const res = getFireEventPresentation('ring_enqueue_failed');
    assert.equal(res.label, 'فشل المنسق، رجع للمسار القديم');
    assert.equal(res.exportLabel, 'فشل المنسق، رجع للمسار القديم (RING_ENQUEUE_FAILED)');
    assert.equal(res.badgeClass, 'text-gold-text bg-gold/10');
    assert.ok(!res.badgeClass.includes('danger'));
    assert.equal(res.icon, 'warning');
  });

  test('unknown decision falls back identically to skipped', () => {
    const res = getFireEventPresentation('some_unexpected_value');
    assert.equal(res.label, 'تم التخطي');
    assert.equal(res.exportLabel, 'تم التخطي (SKIPPED)');
    assert.equal(res.badgeClass, 'text-danger bg-danger/10');
    assert.equal(res.icon, 'error');
  });
});

describe('toggleRingCoordinatorAndReschedule (Commit 5a-1)', () => {
  const g = globalThis as any;
  const prevWindow = g.window;

  afterEach(() => {
    setAthanPluginBridgeForTesting(null);
    g.window = prevWindow;
  });

  test('dispatches khushu-settings-changed when flag flips false -> true and true -> false', async () => {
    const dispatched: string[] = [];
    const target = new EventTarget();
    target.addEventListener('khushu-settings-changed', (e) => {
      dispatched.push(e.type);
    });
    g.window = target;

    let stored = false;
    setAthanPluginBridgeForTesting({
      setRingCoordinatorEnabled: async ({ enabled }) => {
        stored = enabled;
        return { enabled: stored };
      },
    });

    const nextTrue = await toggleRingCoordinatorAndReschedule(false);
    assert.equal(nextTrue, true);
    assert.deepEqual(dispatched, ['khushu-settings-changed']);

    const nextFalse = await toggleRingCoordinatorAndReschedule(true);
    assert.equal(nextFalse, false);
    assert.deepEqual(dispatched, ['khushu-settings-changed', 'khushu-settings-changed']);
  });

  test('does not dispatch reschedule when web fallback keeps flag unchanged at false', async () => {
    const dispatched: string[] = [];
    const target = new EventTarget();
    target.addEventListener('khushu-settings-changed', (e) => {
      dispatched.push(e.type);
    });
    g.window = target;
    setAthanPluginBridgeForTesting(null);

    const next = await toggleRingCoordinatorAndReschedule(false);
    assert.equal(next, false);
    assert.deepEqual(dispatched, []);
  });
});
