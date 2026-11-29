import React, { useState } from 'react';
import { Send, Pause, Play, ZoomIn, HelpCircle, UserCheck, RotateCcw } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { SUPPORTED_LANGUAGES, type LanguageCode } from '../data/strings';

interface BottomBarProps {
  onSendText: (text: string) => Promise<void>;
  onTogglePause: () => Promise<void>;
  onLanguageChange: (code: LanguageCode) => Promise<void>;
  onToggleHelp: () => Promise<void>;
  onEraseSavedData: () => Promise<void>;
}

export function BottomBar({
  onSendText,
  onTogglePause,
  onLanguageChange,
  onToggleHelp,
  onEraseSavedData,
}: BottomBarProps) {
  const {
    language,
    userName,
    setUserName,
    voiceStatus,
    hasStarted,
    largeText,
    setLargeText,
    helpMode,
    textInputRef,
  } = useApp();

  const [draft, setDraft] = useState('');
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(userName);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    await onSendText(text);
  };

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    setUserName(nameDraft.trim());
    setEditingName(false);
  };

  const isPaused = voiceStatus === 'paused' || !hasStarted;

  return (
    <section
      aria-label="Controls and typed input"
      className="rounded-2xl border border-[#3D352E] bg-[#1F1B18] p-4 sm:p-5 space-y-4"
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="flex flex-col sm:flex-row gap-3">
        <label htmlFor="type-instead-input" className="sr-only">
          Type instead
        </label>
        <input
          ref={textInputRef}
          id="type-instead-input"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Type a message or command…"
          className="min-h-[52px] flex-1 rounded-xl border border-[#4A4038] bg-[#141210] px-4 py-2.5 text-lg text-[#FAF6F0] placeholder:text-[#A89F94] focus:border-[#FBBF24]"
        />
        <button
          type="submit"
          className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-[#FBBF24] px-6 py-2.5 text-lg font-bold text-[#141210] hover:bg-[#FCD34D] transition-colors cursor-pointer"
        >
          <Send className="h-5 w-5" aria-hidden="true" />
          <span>Send</span>
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => void onTogglePause()}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#FBBF24]/70 bg-[#29231E] px-4 py-2.5 text-base font-bold text-[#FBBF24] hover:bg-[#FBBF24] hover:text-[#141210] transition-colors cursor-pointer"
        >
          {isPaused ? (
            <>
              <Play className="h-5 w-5" aria-hidden="true" />
              <span>Resume listening</span>
            </>
          ) : (
            <>
              <Pause className="h-5 w-5" aria-hidden="true" />
              <span>Pause listening</span>
            </>
          )}
        </button>

        <button
          type="button"
          aria-pressed={helpMode}
          onClick={() => void onToggleHelp()}
          className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl border px-4 py-2.5 text-base font-bold transition-colors cursor-pointer ${
            helpMode
              ? 'border-[#FBBF24] bg-[#FBBF24] text-[#141210]'
              : 'border-[#4A4038] bg-[#29231E] text-[#FAF6F0] hover:border-[#FBBF24] hover:text-[#FBBF24]'
          }`}
        >
          <HelpCircle className="h-5 w-5" aria-hidden="true" />
          <span>{helpMode ? 'Exit help' : 'Help'}</span>
        </button>

        <div className="flex items-center gap-2">
          <label htmlFor="language-select" className="sr-only">
            Assistant language
          </label>
          <select
            id="language-select"
            value={language === 'unknown' ? 'en-IN' : language}
            onChange={(e) => void onLanguageChange(e.target.value as LanguageCode)}
            className="min-h-[48px] rounded-xl border border-[#4A4038] bg-[#29231E] px-3.5 py-2 text-base font-semibold text-[#FBBF24] focus:border-[#FBBF24]"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name} ({lang.nativeName})
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          aria-pressed={largeText}
          onClick={() => setLargeText((prev) => !prev)}
          className={`inline-flex min-h-[48px] items-center gap-2 rounded-xl border px-4 py-2.5 text-base font-bold transition-colors cursor-pointer ${
            largeText
              ? 'border-[#FBBF24] bg-[#FBBF24] text-[#141210]'
              : 'border-[#4A4038] bg-[#29231E] text-[#FAF6F0] hover:border-[#FBBF24]'
          }`}
        >
          <ZoomIn className="h-5 w-5" aria-hidden="true" />
          <span>Large text {largeText ? 'On' : 'Off'}</span>
        </button>

        {!editingName ? (
          <button
            type="button"
            onClick={() => {
              setNameDraft(userName);
              setEditingName(true);
            }}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#4A4038] bg-[#29231E] px-4 py-2.5 text-base font-medium text-[#D6CFC5] hover:border-[#FBBF24] hover:text-[#FAF6F0] transition-colors cursor-pointer"
          >
            <UserCheck className="h-4 w-4 text-[#FBBF24]" aria-hidden="true" />
            <span>{userName.trim() ? `Name: ${userName.trim()}` : 'Set your name'}</span>
          </button>
        ) : (
          <form onSubmit={handleSaveName} className="flex items-center gap-2">
            <label htmlFor="profile-name-input" className="sr-only">
              Your name
            </label>
            <input
              id="profile-name-input"
              type="text"
              value={nameDraft}
              onChange={(e) => setNameDraft(e.target.value)}
              placeholder="Your name"
              className="min-h-[48px] w-40 rounded-xl border border-[#FBBF24] bg-[#141210] px-3 py-1.5 text-base text-[#FAF6F0]"
            />
            <button
              type="submit"
              className="min-h-[48px] rounded-xl bg-[#FBBF24] px-4 py-2 text-base font-bold text-[#141210] cursor-pointer"
            >
              Save
            </button>
          </form>
        )}

        <button
          type="button"
          onClick={() => void onEraseSavedData()}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#4A4038] bg-[#29231E] px-4 py-2.5 text-base font-medium text-[#FCA5A5] hover:border-[#F87171] transition-colors cursor-pointer"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Erase saved data</span>
        </button>
      </div>
    </section>
  );
}
