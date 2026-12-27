/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { Upload, Link2, Plus, Trash2, Play, Pause, Check, Music2, AlertCircle } from 'lucide-react';
import { saveCustomAudio, deleteCustomAudio, type AudioTrack } from '../../../utils/audioStorage';
import type { MuezzinOption } from '../../../types';

export interface CustomAudioManagerProps {
  customMuezzins: MuezzinOption[];
  playingAudioId: string | null;
  audioIsPlaying: boolean;
  selectedFajrId?: string;
  selectedGeneralId?: string;
  onSelectFajr?: (id: string) => void;
  onSelectGeneral?: (id: string) => void;
  onTogglePlay: (id: string, url: string) => void;
  onAudiosChanged: (added?: AudioTrack) => void;
  compact?: boolean;
  defaultCategory?: 'general' | 'fajr';
}

const MAX_FILE_BYTES = 18 * 1024 * 1024; // 18 MB safe IndexedDB limit

export const CustomAudioManager: React.FC<CustomAudioManagerProps> = ({
  customMuezzins,
  playingAudioId,
  audioIsPlaying,
  selectedFajrId,
  selectedGeneralId,
  onSelectFajr,
  onSelectGeneral,
  onTogglePlay,
  onAudiosChanged,
  compact = false,
  defaultCategory = 'general',
}) => {
  const [sourceMode, setSourceMode] = useState<'file' | 'url'>('file');
  const [trackName, setTrackName] = useState('');
  const [trackUrl, setTrackUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isFajr, setIsFajr] = useState(defaultCategory === 'fajr');
  const [isSaving, setIsSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setErrorMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('audio/') && !/\.(mp3|m4a|wav|ogg|aac|flac)$/i.test(file.name)) {
      setErrorMsg('يرجى اختيار ملف صوتي صالح (MP3, M4A, WAV, OGG).');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setErrorMsg('حجم الملف كبير جداً (الحد الأقصى ١٨ ميجابايت).');
      return;
    }
    setSelectedFile(file);
    if (!trackName.trim()) {
      const cleaned = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim();
      setTrackName(cleaned.slice(0, 48));
    }
  };

  const handleSave = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    const cleanName = trackName.trim();
    if (!cleanName) {
      setErrorMsg('أدخل اسماً للمؤذن أو الذكر الصوتي أولاً.');
      return;
    }

    if (sourceMode === 'file' && !selectedFile) {
      setErrorMsg('اختر ملفاً صوتياً من جهازك أولاً.');
      return;
    }
    if (sourceMode === 'url') {
      const cleanUrl = trackUrl.trim();
      if (!cleanUrl || !/^https?:\/\//i.test(cleanUrl)) {
        setErrorMsg('أدخل رابطاً مباشراً يبدأ بـ http:// أو https://');
        return;
      }
    }

    setIsSaving(true);
    try {
      const added = await saveCustomAudio(
        cleanName,
        sourceMode === 'file' ? selectedFile!.name : cleanUrlFilename(trackUrl.trim()),
        sourceMode === 'file' ? selectedFile : null,
        sourceMode === 'url' ? trackUrl.trim() : null,
        isFajr
      );
      setTrackName('');
      setTrackUrl('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setSuccessMsg(`تم حفظ "${cleanName}" بنجاح وأصبح جاهزاً للاستخدام في الأذان والمنبهات.`);
      onAudiosChanged(added);
      window.dispatchEvent(new CustomEvent('hemmaty-custom-audios-changed'));
      setTimeout(() => setSuccessMsg(null), 4000);
      if (compact) setIsFormOpen(false);
    } catch (err) {
      console.error('Failed saving custom audio:', err);
      setErrorMsg('تعذر حفظ الملف الصوتي على الجهاز.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    try {
      await deleteCustomAudio(id);
      setSuccessMsg(`تم حذف "${name}".`);
      onAudiosChanged();
      window.dispatchEvent(new CustomEvent('hemmaty-custom-audios-changed'));
      setTimeout(() => setSuccessMsg(null), 2500);
    } catch (err) {
      console.error('Failed deleting custom audio:', err);
      setErrorMsg('تعذر حذف الصوت المخصص.');
    }
  };

  return (
    <div className={`space-y-3 ${compact ? '' : 'pt-3 border-t border-line'}`} dir="rtl">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2">
          <Music2 className="w-4 h-4 text-accent-text shrink-0" aria-hidden="true" />
          <span className="text-xs font-black text-text-primary">
            إضافة مؤذن أو ذكر صوتي خاص
          </span>
        </div>
        <button
          type="button"
          onClick={() => setIsFormOpen((v) => !v)}
          className="min-h-9 px-3 py-1 rounded-[var(--radius-row)] bg-accent/10 hover:bg-accent/20 border border-accent/25 text-accent-text text-xs font-black flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap"
        >
          <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{isFormOpen ? 'إخفاء النموذج' : 'إضافة صوت من جهازك'}</span>
        </button>
      </div>

      {isFormOpen && (
        <div className="p-3.5 rounded-[var(--radius-row)] bg-surface-raised border border-line space-y-3">
          {/* Source mode switcher */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-surface-card border border-line rounded-[var(--radius-row)]">
            <button
              type="button"
              onClick={() => {
                setSourceMode('file');
                setErrorMsg(null);
              }}
              className={`min-h-9 px-2.5 py-1.5 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                sourceMode === 'file'
                  ? 'bg-accent text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>ملف من الجهاز</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setSourceMode('url');
                setErrorMsg(null);
              }}
              className={`min-h-9 px-2.5 py-1.5 rounded-lg text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                sourceMode === 'url'
                  ? 'bg-accent text-white'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              <Link2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>رابط صوتي مباشر</span>
            </button>
          </div>

          {/* Name input */}
          <div className="space-y-1">
            <label className="text-[11px] font-bold text-text-secondary block">
              الاسم (مؤذن أو ذكر خاص):
            </label>
            <input
              type="text"
              value={trackName}
              onChange={(e) => setTrackName(e.target.value)}
              placeholder="مثال: الشيخ مصطفى إسماعيل · أو استغفار هادئ"
              className="w-full min-h-10 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-primary text-xs font-bold focus:outline-none focus:ring-2 focus:ring-accent/40 placeholder:text-text-muted"
            />
          </div>

          {sourceMode === 'file' ? (
            <div className="space-y-1.5">
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,.mp3,.m4a,.wav,.ogg,.aac"
                onChange={handleFileChange}
                className="hidden"
                id="hemmaty-custom-audio-file"
              />
              <label
                htmlFor="hemmaty-custom-audio-file"
                className="w-full min-h-11 px-3 py-2.5 rounded-[var(--radius-row)] border border-dashed border-accent/40 bg-accent/5 hover:bg-accent/10 text-accent-text text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-colors text-center"
              >
                <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">
                  {selectedFile ? selectedFile.name : 'اختر ملف MP3 / M4A / WAV من جهازك (حتى ١٨ ميجا)'}
                </span>
              </label>
            </div>
          ) : (
            <div className="space-y-1">
              <label className="text-[11px] font-bold text-text-secondary block">
                رابط الملف الصوتي المباشر:
              </label>
              <input
                type="url"
                dir="ltr"
                value={trackUrl}
                onChange={(e) => setTrackUrl(e.target.value)}
                placeholder="https://example.com/athan.mp3"
                className="w-full min-h-10 px-3 py-2 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-primary text-xs font-bold focus:outline-none focus:ring-2 focus:ring-accent/40 placeholder:text-text-muted"
              />
            </div>
          )}

          {/* Category */}
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] font-bold text-text-secondary">تصنيف الصوت:</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsFajr(false)}
                className={`min-h-8 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                  !isFajr
                    ? 'bg-accent text-white border-accent'
                    : 'bg-surface-card border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                أذان عام / ذكر
              </button>
              <button
                type="button"
                onClick={() => setIsFajr(true)}
                className={`min-h-8 px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer transition-colors ${
                  isFajr
                    ? 'bg-accent text-white border-accent'
                    : 'bg-surface-card border-line text-text-secondary hover:text-text-primary'
                }`}
              >
                أذان الفجر
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-2 rounded-lg bg-danger/10 border border-danger/25 text-danger text-[11px] font-bold flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <button
            type="button"
            disabled={isSaving}
            onClick={handleSave}
            className="w-full min-h-10 py-2 px-4 rounded-[var(--radius-row)] bg-accent hover:bg-accent/90 disabled:opacity-50 text-white text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
          >
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isSaving ? 'جارٍ الحفظ محلياً...' : 'حفظ الصوت للاستخدام الفوري'}</span>
          </button>
        </div>
      )}

      {successMsg && (
        <div className="p-2.5 rounded-[var(--radius-row)] bg-accent/10 border border-accent/25 text-accent-text text-[11px] font-bold">
          {successMsg}
        </div>
      )}

      {/* List of user's custom audios */}
      {customMuezzins.length > 0 && (
        <div className="space-y-1.5">
          {customMuezzins.map((m) => {
            const isPlaying = playingAudioId === m.id && audioIsPlaying;
            const isSelected = selectedFajrId === m.id || selectedGeneralId === m.id;
            return (
              <div
                key={m.id}
                className={`p-2.5 rounded-[var(--radius-row)] border flex items-center justify-between gap-2 transition-colors ${
                  isSelected
                    ? 'border-accent bg-accent/10'
                    : 'border-line bg-surface-raised'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (m.isFajr && onSelectFajr) onSelectFajr(m.id);
                    else if (onSelectGeneral) onSelectGeneral(m.id);
                  }}
                  className="flex-1 min-w-0 text-right cursor-pointer"
                >
                  <div className="text-xs font-black text-text-primary truncate flex items-center gap-1.5">
                    {isSelected && <Check className="w-3.5 h-3.5 text-accent-text shrink-0" />}
                    <span className="truncate">{m.name}</span>
                  </div>
                  <div className="text-[10.5px] text-text-muted mt-0.5">
                    {m.isFajr ? 'مصنّف للفجر' : 'أذان عام / ذكر للمنبه'} · محفوظ على جهازك
                  </div>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onTogglePlay(m.id, m.url || m.src || '')}
                    aria-label={isPlaying ? `إيقاف ${m.name}` : `تشغيل ${m.name}`}
                    className={`w-8 h-8 rounded-[var(--radius-row)] text-white flex items-center justify-center cursor-pointer transition-colors ${
                      isPlaying ? 'bg-danger' : 'bg-accent hover:bg-accent/90'
                    }`}
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(m.id, m.name)}
                    aria-label={`حذف ${m.name}`}
                    className="w-8 h-8 rounded-[var(--radius-row)] border border-line bg-surface-card text-text-muted hover:text-danger hover:border-danger/40 flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

function cleanUrlFilename(url: string): string {
  try {
    const parsed = new URL(url);
    const part = parsed.pathname.split('/').pop();
    return part || 'custom_audio.mp3';
  } catch {
    return 'custom_audio.mp3';
  }
}

export default CustomAudioManager;
