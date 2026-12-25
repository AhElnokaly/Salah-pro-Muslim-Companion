/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

/**
 * View classes annotated with @RemoteView in Android and supported in RemoteViews
 * prior to API 31 (API 31-only compound buttons such as CheckBox/Switch/RadioGroup
 * are intentionally excluded so layouts remain compatible with older devices).
 */
const ALLOWED_REMOTE_VIEW_CLASSES = new Set<string>([
  'AdapterViewFlipper',
  'AnalogClock',
  'Button',
  'Chronometer',
  'FrameLayout',
  'GridLayout',
  'GridView',
  'ImageButton',
  'ImageView',
  'LinearLayout',
  'ListView',
  'ProgressBar',
  'RelativeLayout',
  'StackView',
  'TextClock',
  'TextView',
  'ViewFlipper',
  'ViewStub',
]);

const RES_DIR = path.resolve(process.cwd(), 'android/app/src/main/res');

function stripNonTagXml(xml: string): string {
  return xml
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '')
    .replace(/<\?[\s\S]*?\?>/g, '');
}

function findUnsupportedRemoteViews(xml: string): { allClasses: string[]; unsupported: string[] } {
  const cleaned = stripNonTagXml(xml);
  const tagRegex = /<([A-Za-z][A-Za-z0-9._$:-]*)\b/g;
  const seen = new Set<string>();
  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(cleaned)) !== null) {
    seen.add(match[1]);
  }
  const allClasses = Array.from(seen).sort();
  const unsupported = allClasses.filter((tag) => !ALLOWED_REMOTE_VIEW_CLASSES.has(tag));
  return { allClasses, unsupported };
}

function listWidgetLayoutFiles(): Array<{ relativePath: string; fullPath: string }> {
  const layoutDirs = fs
    .readdirSync(RES_DIR, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && (entry.name === 'layout' || entry.name.startsWith('layout-')))
    .map((entry) => entry.name)
    .sort();

  const files: Array<{ relativePath: string; fullPath: string }> = [];
  for (const dirName of layoutDirs) {
    const dirPath = path.join(RES_DIR, dirName);
    for (const fileName of fs.readdirSync(dirPath).sort()) {
      if (!fileName.endsWith('.xml')) continue;
      // Activity layouts are inflated via setContentView(), not RemoteViews.
      if (fileName.startsWith('activity_')) continue;
      files.push({
        relativePath: `${dirName}/${fileName}`,
        fullPath: path.join(dirPath, fileName),
      });
    }
  }
  return files;
}

describe('Android widget layouts — RemoteViews class allowlist', () => {
  it('detects unsupported classes and ignores commented-out tags', () => {
    const sample = `
      <!-- <View /> <Space /> -->
      <LinearLayout>
        <View android:layout_width="1dp" android:layout_height="1dp" />
        <Space android:layout_width="4dp" android:layout_height="0dp" />
        <androidx.constraintlayout.widget.ConstraintLayout />
        <view class="android.view.View" />
        <TextView />
      </LinearLayout>
    `;
    const result = findUnsupportedRemoteViews(sample);
    assert.deepEqual(result.unsupported, [
      'Space',
      'View',
      'androidx.constraintlayout.widget.ConstraintLayout',
      'view',
    ]);
  });

  it('includes Look A and Look B layouts in both layout and layout-v31', () => {
    const files = listWidgetLayoutFiles().map((f) => f.relativePath);
    for (const required of [
      'layout/salah_widget_look_a_layout.xml',
      'layout-v31/salah_widget_look_a_layout.xml',
      'layout/salah_widget_look_b_layout.xml',
      'layout-v31/salah_widget_look_b_layout.xml',
    ]) {
      assert.ok(files.includes(required), `Missing required widget layout: ${required}`);
    }
  });

  it('uses only RemoteViews-supported view classes in every widget layout (layout and layout-v31)', () => {
    const files = listWidgetLayoutFiles();
    assert.ok(files.length > 0, 'Expected at least one widget layout XML file');

    const violations: string[] = [];
    for (const file of files) {
      const xml = fs.readFileSync(file.fullPath, 'utf8');
      const { unsupported } = findUnsupportedRemoteViews(xml);
      if (unsupported.length > 0) {
        violations.push(`${file.relativePath}: ${unsupported.join(', ')}`);
      }
    }

    assert.deepEqual(
      violations,
      [],
      `Unsupported RemoteViews classes found:\n${violations.join('\n')}`
    );
  });

  it('ensures no widget layout uses non-widget XML references in R.layout calls', () => {
    const widgetDir = path.resolve(process.cwd(), 'android/app/src/main/java/com/salahpro/app/widget');
    const widgetFiles = new Set(listWidgetLayoutFiles().map((f) => path.basename(f.relativePath, '.xml')));
    const missing: string[] = [];

    for (const entry of fs.readdirSync(widgetDir).sort()) {
      if (!entry.endsWith('.kt') && !entry.endsWith('.java')) continue;
      const src = fs.readFileSync(path.join(widgetDir, entry), 'utf8');
      const regex = /RemoteViews\([^)]*R\.layout\.([A-Za-z0-9_]+)/g;
      let match: RegExpExecArray | null;
      while ((match = regex.exec(src)) !== null) {
        if (!widgetFiles.has(match[1])) {
          missing.push(`${entry}: R.layout.${match[1]}`);
        }
      }
      // Also check indirect `val layoutRes = ... R.layout.xxx` patterns used by RemoteViews
      if (src.includes('RemoteViews(') && !entry.includes('Activity')) {
        const layoutRefRegex = /R\.layout\.([A-Za-z0-9_]+)/g;
        while ((match = layoutRefRegex.exec(src)) !== null) {
          if (!widgetFiles.has(match[1])) {
            missing.push(`${entry}: R.layout.${match[1]}`);
          }
        }
      }
    }

    assert.deepEqual(
      missing,
      [],
      `RemoteViews layout references missing from audited widget layouts:\n${missing.join('\n')}`
    );
  });
});
