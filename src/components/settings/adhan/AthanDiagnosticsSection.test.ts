import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { getFireEventPresentation } from './AthanDiagnosticsSection';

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
