import React, { useRef, useState } from 'react';
import { Upload, Camera, FileText, Volume2 } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { callVision, type VisionDocumentResult } from '../lib/api';
import { getStrings, type LanguageCode } from '../data/strings';

const MAX_BYTES = 8 * 1024 * 1024;

function resolveFileMimeType(file: File): string {
  if (file.type) return file.type;
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

interface DocumentPanelProps {
  onSpeak: (text: string, lang?: LanguageCode, remember?: boolean) => Promise<void>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}

export function DocumentPanel({ onSpeak, fileInputRef }: DocumentPanelProps) {
  const {
    language,
    documentResult,
    setDocumentResult,
    docUploadBtnRef,
    showToast,
    addMessage,
  } = useApp();

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [isReading, setIsReading] = useState(false);
  const [showFullText, setShowFullText] = useState(false);

  const effectiveLang: LanguageCode = language === 'unknown' ? 'en-IN' : language;
  const strings = getStrings(effectiveLang);

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_BYTES) {
      showToast(strings.fileTooBig, 'error');
      await onSpeak(strings.fileTooBig, effectiveLang, false);
      return;
    }

    setIsReading(true);
    try {
      const dataBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || '');
          const comma = result.indexOf(',');
          resolve(comma >= 0 ? result.slice(comma + 1) : result);
        };
        reader.onerror = () => reject(new Error('Could not read file'));
        reader.readAsDataURL(file);
      });

      const res = (await callVision({
        mode: 'document',
        fileName: file.name,
        mimeType: resolveFileMimeType(file),
        dataBase64,
        language,
      })) as VisionDocumentResult;

      if (res.error === 'unreadable' || (!res.summary && !res.fullText)) {
        showToast(strings.unreadableFile, 'error');
        await onSpeak(strings.unreadableFile, effectiveLang, false);
        return;
      }

      setDocumentResult({
        ...res,
        fileName: file.name,
      });

      const amountsText =
        res.amounts.length > 0
          ? `${strings.docAmountsPrefix} ${res.amounts.map((a) => `${a.label} ${a.value}`).join(', ')}.`
          : '';
      const deadlinesText =
        res.deadlines.length > 0
          ? `${strings.docDeadlinesPrefix} ${res.deadlines.map((d) => `${d.label} ${d.date}`).join(', ')}.`
          : '';

      const spoken = strings.docScannedIntro(
        res.docType,
        res.summary,
        amountsText,
        deadlinesText
      );

      addMessage('assistant', spoken);
      await onSpeak(spoken, effectiveLang, true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : strings.unreadableFile;
      showToast(msg, 'error');
      await onSpeak(strings.unreadableFile, effectiveLang, false);
    } finally {
      setIsReading(false);
    }
  };

  const handleReadDocumentAloud = async () => {
    if (!documentResult) return;
    const amountsText =
      documentResult.amounts.length > 0
        ? `${strings.docAmountsPrefix} ${documentResult.amounts
            .map((a) => `${a.label} ${a.value}`)
            .join(', ')}.`
        : '';
    const deadlinesText =
      documentResult.deadlines.length > 0
        ? `${strings.docDeadlinesPrefix} ${documentResult.deadlines
            .map((d) => `${d.label} ${d.date}`)
            .join(', ')}.`
        : '';
    const spoken = strings.docScannedIntro(
      documentResult.docType,
      documentResult.summary,
      amountsText,
      deadlinesText
    );
    addMessage('assistant', spoken);
    await onSpeak(spoken, effectiveLang, true);
  };

  return (
    <section aria-label="Document reader workspace" className="space-y-6">
      <div className="rounded-2xl border border-[#3D352E] bg-[#1F1B18] p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-[#FBBF24]">
            Read Bill, Letter, or Document
          </h2>
          <p className="text-base sm:text-lg text-[#D6CFC5]">
            Upload an image or PDF (up to 8 MB). I will summarize it, read amounts and deadlines, and answer your questions.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf"
            className="sr-only"
            aria-label="Choose bill, letter, or document file"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              void handleFileSelected(f);
            }}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            aria-label="Take photo of document with camera"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              void handleFileSelected(f);
            }}
          />

          <button
            ref={docUploadBtnRef}
            type="button"
            disabled={isReading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[52px] items-center gap-3 rounded-xl bg-[#FBBF24] px-6 py-3 text-lg font-bold text-[#141210] hover:bg-[#FCD34D] disabled:opacity-60 cursor-pointer"
          >
            <Upload className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              {isReading ? 'Reading document…' : 'Upload bill, letter or document (Shortcut: U)'}
            </span>
          </button>

          <button
            type="button"
            disabled={isReading}
            onClick={() => cameraInputRef.current?.click()}
            className="inline-flex min-h-[52px] items-center gap-2.5 rounded-xl border border-[#4A4038] bg-[#29231E] px-5 py-3 text-base font-bold text-[#FAF6F0] hover:border-[#FBBF24] cursor-pointer"
          >
            <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Take photo</span>
          </button>
        </div>
      </div>

      {documentResult && (
        <div className="rounded-2xl border border-[#3D352E] bg-[#1F1B18] p-5 sm:p-6 space-y-5">
          <div
            role="note"
            className="rounded-xl border border-[#FBBF24]/50 bg-[#2B2214] px-4 py-3 text-base font-medium text-[#FDE68A]"
          >
            AI-read summary · please verify important amounts.
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-2xl font-bold text-[#FBBF24]">
                {documentResult.docType}
              </h3>
              <button
                type="button"
                onClick={() => void handleReadDocumentAloud()}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#FBBF24]/70 bg-[#29231E] px-4 py-2 text-base font-bold text-[#FBBF24] hover:bg-[#FBBF24] hover:text-[#141210] cursor-pointer"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Read document aloud</span>
              </button>
            </div>
            <p className="text-lg sm:text-xl leading-relaxed text-[#FAF6F0]">
              {documentResult.summary}
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-[#3D352E] bg-[#29231E] p-4 space-y-2">
              <h4 className="text-base font-bold text-[#FBBF24]">Amounts</h4>
              {documentResult.amounts.length === 0 ? (
                <p className="text-base text-[#A89F94]">No amounts detected.</p>
              ) : (
                <ul className="space-y-1.5 text-base text-[#FAF6F0]">
                  {documentResult.amounts.map((a, i) => (
                    <li key={i} className="font-mono-num">
                      <span className="text-[#D6CFC5]">{a.label}:</span>{' '}
                      <strong className="text-[#FBBF24]">{a.value}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-[#3D352E] bg-[#29231E] p-4 space-y-2">
              <h4 className="text-base font-bold text-[#FBBF24]">Deadlines</h4>
              {documentResult.deadlines.length === 0 ? (
                <p className="text-base text-[#A89F94]">No deadlines detected.</p>
              ) : (
                <ul className="space-y-1.5 text-base text-[#FAF6F0]">
                  {documentResult.deadlines.map((d, i) => (
                    <li key={i} className="font-mono-num">
                      <span className="text-[#D6CFC5]">{d.label}:</span>{' '}
                      <strong className="text-[#FBBF24]">{d.date}</strong>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {documentResult.keyFacts.length > 0 && (
            <div className="rounded-xl border border-[#3D352E] bg-[#29231E] p-4 space-y-2">
              <h4 className="text-base font-bold text-[#FBBF24]">Key Facts</h4>
              <ul className="space-y-1.5 text-base text-[#FAF6F0]">
                {documentResult.keyFacts.map((k, i) => (
                  <li key={i}>
                    <span className="text-[#D6CFC5]">{k.label}:</span> {k.value}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {documentResult.actionsNeeded.length > 0 && (
            <div className="rounded-xl border border-[#3D352E] bg-[#29231E] p-4 space-y-2">
              <h4 className="text-base font-bold text-[#FBBF24]">Actions Needed</h4>
              <ul className="list-disc pl-5 space-y-1.5 text-base text-[#FAF6F0]">
                {documentResult.actionsNeeded.map((act, i) => (
                  <li key={i}>{act}</li>
                ))}
              </ul>
            </div>
          )}

          {documentResult.fullText && (
            <div>
              <button
                type="button"
                aria-expanded={showFullText}
                onClick={() => setShowFullText((p) => !p)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#4A4038] bg-[#29231E] px-4 py-2 text-base font-bold text-[#FBBF24] hover:border-[#FBBF24] cursor-pointer"
              >
                <FileText className="h-5 w-5" aria-hidden="true" />
                <span>{showFullText ? 'Hide extracted text' : 'Show extracted text'}</span>
              </button>
              {showFullText && (
                <pre className="mt-3 whitespace-pre-wrap rounded-xl border border-[#3D352E] bg-[#141210] p-4 text-sm sm:text-base text-[#D6CFC5]">
                  {documentResult.fullText}
                </pre>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
