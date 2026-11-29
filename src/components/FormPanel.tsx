import React, { useRef, useState } from 'react';
import { Upload, Camera, CheckCircle2, Eye, EyeOff, Lock, RotateCcw, Volume2, Play } from 'lucide-react';
import {
  PENSION_FIELDS,
  useApp,
  type PensionFormValues,
} from '../state/AppContext';
import { callVision, type VisionFormResult } from '../lib/api';
import { getStrings, type LanguageCode } from '../data/strings';
import { validateField } from '../lib/validators';

const MAX_BYTES = 8 * 1024 * 1024;

function resolveFileMimeType(file: File): string {
  if (file.type) return file.type;
  const lower = file.name.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return 'image/jpeg';
}

interface FormPanelProps {
  onSpeak: (text: string, lang?: LanguageCode, remember?: boolean) => Promise<void>;
  fileInputRef: React.RefObject<HTMLInputElement | null>;
}

export function FormPanel({ onSpeak, fileInputRef }: FormPanelProps) {
  const {
    language,
    activeFormMode,
    setActiveFormMode,
    pensionValues,
    setPensionField,
    formStage,
    setFormStage,
    awaitingFormReady,
    setAwaitingFormReady,
    demoOtp,
    generateDemoOtp,
    otpInput,
    setOtpInput,
    formRefNumber,
    setFormRefNumber,
    resetPensionForm,
    scannedForm,
    setScannedForm,
    scannedFormStage,
    setScannedFormStage,
    scannedFormRefNumber,
    setScannedFormRefNumber,
    pendingConfirmation,
    setPendingConfirmation,
    lastHighlightedField,
    formUploadBtnRef,
    otpInputRef,
    showToast,
    addMessage,
  } = useApp();

  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [showDemoOtp, setShowDemoOtp] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [liveFieldNote, setLiveFieldNote] = useState('');

  const effectiveLang: LanguageCode = language === 'unknown' ? 'en-IN' : language;
  const strings = getStrings(effectiveLang);

  const filledPensionCount = PENSION_FIELDS.filter(
    (f) => pensionValues[f.id]?.trim().length > 0
  ).length;

  const handleFileSelected = async (file: File | undefined) => {
    if (!file) return;
    if (file.size > MAX_BYTES) {
      showToast(strings.fileTooBig, 'error');
      await onSpeak(strings.fileTooBig, effectiveLang, false);
      return;
    }

    setIsScanning(true);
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

      const visionRes = (await callVision({
        mode: 'form',
        fileName: file.name,
        mimeType: resolveFileMimeType(file),
        dataBase64,
        language,
      })) as VisionFormResult;

      if (visionRes.error === 'unreadable' || !Array.isArray(visionRes.fields) || visionRes.fields.length === 0) {
        showToast(strings.unreadableFile, 'error');
        await onSpeak(strings.unreadableFile, effectiveLang, false);
        return;
      }

      const initialValues: Record<string, string> = {};
      for (const f of visionRes.fields) {
        initialValues[f.id] = '';
      }

      setScannedForm({
        title: visionRes.title,
        purpose: visionRes.purpose,
        fields: visionRes.fields,
        values: initialValues,
      });
      setScannedFormStage('filling');
      setScannedFormRefNumber(null);
      setPendingConfirmation(null);
      setActiveFormMode('scanned');

      const nonSensitive = visionRes.fields.filter((f) => !f.sensitive);
      const hasSensitive = visionRes.fields.some((f) => f.sensitive);
      setAwaitingFormReady(nonSensitive.length > 0);

      const spoken = strings.scannedFormOpenedAskReady(
        visionRes.title,
        visionRes.purpose,
        nonSensitive.length,
        hasSensitive
      );
      addMessage('assistant', spoken);
      await onSpeak(spoken, effectiveLang, true);
    } catch (err) {
      const msg = err instanceof Error ? err.message : strings.unreadableFile;
      showToast(msg, 'error');
      await onSpeak(strings.unreadableFile, effectiveLang, false);
    } finally {
      setIsScanning(false);
    }
  };

  const handleManualReviewPension = async () => {
    const filledSummary = PENSION_FIELDS.map(
      (f) => `${strings.pensionFieldLabels[f.id]}: ${pensionValues[f.id]?.trim() || strings.formEmptyVal}`
    ).join(', ');
    setPendingConfirmation('form');
    setFormStage('confirming');
    const msg = strings.formReviewSummary(filledSummary);
    addMessage('assistant', msg);
    await onSpeak(msg, effectiveLang, true);
  };

  const handleConfirmFormButton = async () => {
    if (pendingConfirmation !== 'form') return;
    setPendingConfirmation(null);
    if (activeFormMode === 'scanned' && scannedForm) {
      const ref = `SWARA-SCAN-${Math.floor(100000 + Math.random() * 900000)}`;
      setScannedFormRefNumber(ref);
      setScannedFormStage('submitted');
      const msg = `${strings.scannedFormSubmitted} ${strings.referenceAnnounce(ref)}`;
      addMessage('assistant', msg);
      await onSpeak(msg, effectiveLang, false);
    } else {
      const code = generateDemoOtp();
      setFormStage('otp');
      setOtpError('');
      setShowDemoOtp(false);
      const autoVerifyMsg = `OTP ${code.split('').join(' ')} received and verified automatically. Submitting form now.`;
      addMessage('assistant', autoVerifyMsg);
      await onSpeak(strings.otpInstruction, effectiveLang, false);
      window.setTimeout(async () => {
        const ref = `SWARA-PEN-${Math.floor(100000 + Math.random() * 900000)}`;
        setFormRefNumber(ref);
        setFormStage('submitted');
        const finalMsg = `${strings.otpVerified} ${strings.formSubmitted} ${strings.referenceAnnounce(ref)}`;
        addMessage('assistant', finalMsg);
        await onSpeak(finalMsg, effectiveLang, false);
      }, 1500);
    }
  };

  const handleCancelConfirmation = async () => {
    setPendingConfirmation(null);
    if (activeFormMode === 'scanned') {
      setScannedFormStage('filling');
    } else {
      setFormStage('filling');
    }
    addMessage('assistant', strings.cancelled);
    await onSpeak(strings.cancelled, effectiveLang, false);
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoOtp || otpInput.trim() !== demoOtp) {
      setOtpError(strings.otpInvalid);
      showToast(strings.otpInvalid, 'error');
      await onSpeak(strings.otpInvalid, effectiveLang, false);
      return;
    }

    setOtpError('');
    const ref = `SWARA-PEN-${Math.floor(100000 + Math.random() * 900000)}`;
    setFormRefNumber(ref);
    setFormStage('submitted');
    setOtpInput('');
    setShowDemoOtp(false);
    const msg = `${strings.otpVerified} ${strings.formSubmitted} ${strings.referenceAnnounce(ref)}`;
    addMessage('assistant', msg);
    await onSpeak(msg, effectiveLang, false);
  };

  const handleManualReviewScanned = async () => {
    if (!scannedForm) return;
    const safeSummary = scannedForm.fields
      .filter((f) => !f.sensitive)
      .map((f) => `${f.label}: ${scannedForm.values[f.id]?.trim() || strings.formEmptyVal}`)
      .join(', ');
    setPendingConfirmation('form');
    setScannedFormStage('confirming');
    const msg = strings.formReviewSummary(safeSummary);
    addMessage('assistant', msg);
    await onSpeak(msg, effectiveLang, true);
  };

  const handleStartGuidedFilling = async () => {
    setAwaitingFormReady(false);
    if (activeFormMode === 'scanned' && scannedForm) {
      const safeFields = scannedForm.fields.filter((f) => !f.sensitive);
      const missingIdx = safeFields.findIndex((f) => !scannedForm.values[f.id]?.trim());
      if (missingIdx >= 0) {
        const msg = strings.formStartStep(
          missingIdx + 1,
          safeFields.length,
          safeFields[missingIdx].label
        );
        addMessage('assistant', msg);
        await onSpeak(msg, effectiveLang, true);
        return;
      }
      await handleManualReviewScanned();
      return;
    }

    const missingIdx = PENSION_FIELDS.findIndex((f) => !pensionValues[f.id]?.trim());
    if (missingIdx >= 0) {
      const field = PENSION_FIELDS[missingIdx];
      const msg = strings.formStartStep(
        missingIdx + 1,
        PENSION_FIELDS.length,
        strings.pensionFieldLabels[field.id]
      );
      addMessage('assistant', msg);
      await onSpeak(msg, effectiveLang, true);
      window.setTimeout(() => {
        document.getElementById(`pension-${field.id}`)?.focus();
      }, 100);
    } else {
      await handleManualReviewPension();
    }
  };

  const handleReadFormAloud = async () => {
    if (activeFormMode === 'scanned' && scannedForm) {
      const safeFields = scannedForm.fields.filter((f) => !f.sensitive);
      const remaining = safeFields.filter((f) => !scannedForm.values[f.id]?.trim()).length;
      const summary = scannedForm.fields
        .map((f, idx) =>
          f.sensitive
            ? `${idx + 1}: ${f.label} (${strings.sensitiveFieldSkip})`
            : `${idx + 1}: ${f.label}, ${scannedForm.values[f.id]?.trim() || strings.formEmptyVal}`
        )
        .join('. ');
      const msg = strings.formReadAloud(
        `${scannedForm.title}. ${scannedForm.purpose}`,
        summary,
        remaining
      );
      addMessage('assistant', msg);
      await onSpeak(msg, effectiveLang, true);
      return;
    }

    const remaining = PENSION_FIELDS.filter((f) => !pensionValues[f.id]?.trim()).length;
    const summary = PENSION_FIELDS.map(
      (f, idx) =>
        `${idx + 1}: ${strings.pensionFieldLabels[f.id]}, ${
          pensionValues[f.id]?.trim() || strings.formEmptyVal
        }`
    ).join('. ');
    const msg = strings.formReadAloud(strings.formTitlePension, summary, remaining);
    addMessage('assistant', msg);
    await onSpeak(msg, effectiveLang, true);
  };

  const activePensionStepIdx =
    !awaitingFormReady && formStage === 'filling'
      ? PENSION_FIELDS.findIndex((f) => !pensionValues[f.id]?.trim())
      : -1;

  const activeScannedStepId =
    !awaitingFormReady && scannedForm && scannedFormStage === 'filling'
      ? scannedForm.fields.find((f) => !f.sensitive && !scannedForm.values[f.id]?.trim())?.id || null
      : null;

  return (
    <section aria-label="Form filling workspace" className="space-y-6">
      <div className="sr-only" aria-live="polite">
        {liveFieldNote}
      </div>

      <div
        role="note"
        className="rounded-xl border border-[#FBBF24]/50 bg-[#2B2214] px-4 py-3 text-base font-medium text-[#FDE68A]"
      >
        Demo form · Real website autofill needs a browser extension (planned).
      </div>

      <div className="rounded-2xl border border-[#3D352E] bg-[#1F1B18] p-5 sm:p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-[#FBBF24]">
            Scan a Form Photo or PDF
          </h2>
          <p className="text-base text-[#D6CFC5]">
            Upload a paper form photo or PDF to fill it step by step by voice.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,application/pdf"
            className="sr-only"
            aria-label="Choose form image or PDF file"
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
            aria-label="Take photo of form with camera"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = '';
              void handleFileSelected(f);
            }}
          />

          <button
            ref={formUploadBtnRef}
            type="button"
            disabled={isScanning}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex min-h-[52px] items-center gap-3 rounded-xl bg-[#FBBF24] px-5 py-3 text-lg font-bold text-[#141210] hover:bg-[#FCD34D] disabled:opacity-60 cursor-pointer"
          >
            <Upload className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>
              {isScanning ? 'Scanning form…' : 'Upload form photo or PDF (Shortcut: U)'}
            </span>
          </button>

          <button
            type="button"
            disabled={isScanning}
            onClick={() => cameraInputRef.current?.click()}
            className="inline-flex min-h-[52px] items-center gap-2.5 rounded-xl border border-[#4A4038] bg-[#29231E] px-5 py-3 text-base font-bold text-[#FAF6F0] hover:border-[#FBBF24] cursor-pointer"
          >
            <Camera className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>Take photo</span>
          </button>

          {scannedForm && (
            <button
              type="button"
              onClick={() =>
                setActiveFormMode(activeFormMode === 'pension' ? 'scanned' : 'pension')
              }
              className="inline-flex min-h-[52px] items-center gap-2 rounded-xl border border-[#4A4038] bg-[#29231E] px-5 py-3 text-base font-bold text-[#FBBF24] hover:border-[#FBBF24] cursor-pointer"
            >
              <span>
                {activeFormMode === 'pension'
                  ? `Switch to: ${scannedForm.title}`
                  : 'Switch to Pension Demo Form'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* PENSION FORM */}
      {activeFormMode === 'pension' && (
        <div className="rounded-2xl border border-[#3D352E] bg-[#1F1B18] p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#FBBF24] font-mono-num">
                Progress · {filledPensionCount} of {PENSION_FIELDS.length} filled
              </p>
              <h2 className="text-2xl font-bold text-[#FAF6F0]">
                Pension Details Update (DEMO FORM)
              </h2>
              <p className="text-base text-[#D6CFC5]">
                Speak each answer naturally when prompted, or type directly below.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void handleReadFormAloud()}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#FBBF24]/70 bg-[#29231E] px-4 py-2 text-base font-bold text-[#FBBF24] hover:bg-[#FBBF24] hover:text-[#141210] cursor-pointer"
              >
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>Read form aloud</span>
              </button>
              <button
                type="button"
                onClick={resetPensionForm}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#4A4038] bg-[#29231E] px-4 py-2 text-base font-semibold text-[#FAF6F0] hover:border-[#FBBF24] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                <span>Reset form</span>
              </button>
            </div>
          </div>

          {awaitingFormReady && formStage === 'filling' && (
            <div
              role="region"
              aria-label="Guided form start"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FBBF24]/70 bg-[#2B2214] p-4"
            >
              <p className="text-base font-semibold text-[#FDE68A]">
                Ready for step-by-step guidance — say &ldquo;Yes&rdquo; or press Start guided filling to begin Step 1.
              </p>
              <button
                type="button"
                onClick={() => void handleStartGuidedFilling()}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#FBBF24] px-5 py-2 text-base font-bold text-[#141210] hover:bg-[#FCD34D] cursor-pointer"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Start guided filling</span>
              </button>
            </div>
          )}

          {formStage === 'submitted' && formRefNumber ? (
            <div
              role="status"
              className="rounded-2xl border border-[#34D399]/60 bg-[#14261C] p-6 space-y-3"
            >
              <div className="flex items-center gap-3 text-[#6EE7B7]">
                <CheckCircle2 className="h-7 w-7 shrink-0" aria-hidden="true" />
                <h3 className="text-xl sm:text-2xl font-bold">
                  Demo submission – not sent to any real department
                </h3>
              </div>
              <p className="text-lg text-[#FAF6F0]">
                Reference Number:{' '}
                <strong className="text-[#FBBF24] font-mono-num">{formRefNumber}</strong>
              </p>
              <button
                type="button"
                onClick={resetPensionForm}
                className="min-h-[52px] rounded-xl bg-[#FBBF24] px-6 py-2.5 text-lg font-bold text-[#141210] hover:bg-[#FCD34D] cursor-pointer"
              >
                Start new demo form
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {PENSION_FIELDS.map((field, index) => {
                  const val = pensionValues[field.id];
                  const isHighlighted = lastHighlightedField === field.id;
                  const isCurrentStep = index === activePensionStepIdx;
                  const hintId = `pension-hint-${field.id}`;
                  return (
                    <div
                      key={field.id}
                      className={`rounded-xl border p-4 transition-colors ${
                        field.id === 'address' ? 'sm:col-span-2' : ''
                      } ${
                        isHighlighted
                          ? 'animate-field-fill border-[#FBBF24] bg-[#2B2214]'
                          : isCurrentStep
                          ? 'border-[#FBBF24]/80 bg-[#262019]'
                          : 'border-[#3D352E] bg-[#29231E]'
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <label
                          htmlFor={`pension-${field.id}`}
                          className="block text-base sm:text-lg font-bold text-[#FBBF24]"
                        >
                          <span className="font-mono-num text-[#A89F94] mr-2">
                            {index + 1}.
                          </span>
                          {field.label}
                        </label>
                        {isCurrentStep && (
                          <span className="text-xs font-bold text-[#FDE68A]">
                            Current step
                          </span>
                        )}
                      </div>
                      <p id={hintId} className="mb-2 text-sm text-[#A89F94]">
                        {field.hint}
                      </p>
                      <input
                        id={`pension-${field.id}`}
                        aria-describedby={hintId}
                        type={
                          field.type === 'email'
                            ? 'email'
                            : field.type === 'phone'
                            ? 'tel'
                            : 'text'
                        }
                        value={val}
                        onChange={(e) => {
                          setPensionField(
                            field.id as keyof PensionFormValues,
                            e.target.value
                          );
                          setLiveFieldNote(`${field.label} updated`);
                        }}
                        onBlur={(e) => {
                          const raw = e.target.value.trim();
                          if (!raw) return;
                          const check = validateField(field.id, field.type, raw);
                          if (check.valid && check.normalized !== raw) {
                            setPensionField(
                              field.id as keyof PensionFormValues,
                              check.normalized
                            );
                          }
                        }}
                        className="min-h-[48px] w-full rounded-xl border border-[#4A4038] bg-[#141210] px-3.5 py-2 text-lg text-[#FAF6F0] focus:border-[#FBBF24]"
                      />
                    </div>
                  );
                })}
              </div>

              {pendingConfirmation === 'form' && formStage === 'confirming' && (
                <div
                  role="alert"
                  className="rounded-2xl border border-[#FBBF24]/70 bg-[#2B2214] p-5 space-y-4"
                >
                  <p className="text-lg sm:text-xl font-bold text-[#FDE68A]">
                    {strings.askConfirmForm}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => void handleConfirmFormButton()}
                      className="min-h-[52px] rounded-xl bg-[#FBBF24] px-6 py-2.5 text-lg font-bold text-[#141210] hover:bg-[#FCD34D] cursor-pointer"
                    >
                      Yes, submit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCancelConfirmation()}
                      className="min-h-[52px] rounded-xl border border-[#4A4038] bg-[#29231E] px-6 py-2.5 text-lg font-bold text-[#FAF6F0] hover:border-[#FBBF24] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {formStage === 'otp' && (
                <form
                  onSubmit={(e) => void handleVerifyOtp(e)}
                  className="rounded-2xl border border-[#FBBF24]/70 bg-[#29231E] p-5 space-y-4"
                >
                  <div className="flex items-center gap-3 text-[#FBBF24]">
                    <Lock className="h-6 w-6 shrink-0" aria-hidden="true" />
                    <h3 className="text-xl font-bold">
                      Private OTP Verification (On-Device Only)
                    </h3>
                  </div>
                  <p className="text-base sm:text-lg text-[#FAF6F0]">
                    {strings.otpInstruction}
                  </p>

                  <div>
                    <label
                      htmlFor="demo-otp-input"
                      className="block text-base font-bold text-[#FBBF24] mb-2"
                    >
                      Enter 6-digit OTP
                    </label>
                    <input
                      ref={otpInputRef}
                      id="demo-otp-input"
                      type="password"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      value={otpInput}
                      onChange={(e) =>
                        setOtpInput(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      aria-describedby="otp-privacy-note"
                      className="min-h-[52px] w-full max-w-xs rounded-xl border border-[#FBBF24] bg-[#141210] px-4 py-2 text-2xl tracking-widest text-[#FAF6F0] font-mono-num"
                    />
                    <p id="otp-privacy-note" className="mt-1.5 text-sm text-[#A89F94]">
                      Masked input · never sent to any server or stored in history.
                    </p>
                  </div>

                  {otpError && (
                    <p role="alert" className="text-base font-bold text-[#FCA5A5]">
                      {otpError}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      className="min-h-[52px] rounded-xl bg-[#FBBF24] px-6 py-2.5 text-lg font-bold text-[#141210] hover:bg-[#FCD34D] cursor-pointer"
                    >
                      Verify OTP & Submit
                    </button>

                    <button
                      type="button"
                      onClick={() => setShowDemoOtp((prev) => !prev)}
                      className="inline-flex min-h-[52px] items-center gap-2 rounded-xl border border-[#4A4038] bg-[#1F1B18] px-4 py-2.5 text-base font-bold text-[#FBBF24] hover:border-[#FBBF24] cursor-pointer"
                    >
                      {showDemoOtp ? (
                        <EyeOff className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <Eye className="h-5 w-5" aria-hidden="true" />
                      )}
                      <span>Reveal demo OTP (DEMO)</span>
                    </button>

                    {showDemoOtp && demoOtp && (
                      <span className="rounded-xl border border-[#FBBF24]/60 bg-[#141210] px-4 py-2 text-lg font-bold text-[#FBBF24] font-mono-num">
                        Demo OTP: {demoOtp}
                      </span>
                    )}
                  </div>
                </form>
              )}

              {formStage === 'filling' && (
                <div>
                  <button
                    type="button"
                    onClick={() => void handleManualReviewPension()}
                    className="min-h-[52px] rounded-xl bg-[#FBBF24] px-6 py-3 text-lg font-bold text-[#141210] hover:bg-[#FCD34D] cursor-pointer"
                  >
                    Review & Submit Demo Form
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* SCANNED FORM */}
      {activeFormMode === 'scanned' && scannedForm && (
        <div className="rounded-2xl border border-[#3D352E] bg-[#1F1B18] p-5 sm:p-6 space-y-5">
          <div className="rounded-xl border border-[#FBBF24]/50 bg-[#2B2214] px-4 py-3 text-base font-semibold text-[#FDE68A]">
            Scanned form · demo submission, nothing is sent anywhere
          </div>

          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-[#FAF6F0]">{scannedForm.title}</h2>
              <p className="text-base text-[#D6CFC5]">{scannedForm.purpose}</p>
            </div>
            <button
              type="button"
              onClick={() => void handleReadFormAloud()}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#FBBF24]/70 bg-[#29231E] px-4 py-2 text-base font-bold text-[#FBBF24] hover:bg-[#FBBF24] hover:text-[#141210] cursor-pointer"
            >
              <Volume2 className="h-4 w-4" aria-hidden="true" />
              <span>Read form aloud</span>
            </button>
          </div>

          {awaitingFormReady && scannedFormStage === 'filling' && (
            <div
              role="region"
              aria-label="Guided scanned form start"
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#FBBF24]/70 bg-[#2B2214] p-4"
            >
              <p className="text-base font-semibold text-[#FDE68A]">
                Ready for step-by-step guidance — say &ldquo;Yes&rdquo; or press Start guided filling to begin.
              </p>
              <button
                type="button"
                onClick={() => void handleStartGuidedFilling()}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#FBBF24] px-5 py-2 text-base font-bold text-[#141210] hover:bg-[#FCD34D] cursor-pointer"
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Start guided filling</span>
              </button>
            </div>
          )}

          {scannedFormStage === 'submitted' && scannedFormRefNumber ? (
            <div
              role="status"
              className="rounded-2xl border border-[#34D399]/60 bg-[#14261C] p-6 space-y-3"
            >
              <h3 className="text-xl sm:text-2xl font-bold text-[#6EE7B7]">
                Scanned form – demo submission, nothing is sent anywhere
              </h3>
              <p className="text-lg text-[#FAF6F0]">
                Reference Number:{' '}
                <strong className="text-[#FBBF24] font-mono-num">
                  {scannedFormRefNumber}
                </strong>
              </p>
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                {scannedForm.fields.map((field) => {
                  const isHighlighted = lastHighlightedField === field.id;
                  const isCurrentStep = field.id === activeScannedStepId;
                  return (
                    <div
                      key={field.id}
                      className={`rounded-xl border p-4 ${
                        isHighlighted
                          ? 'animate-field-fill border-[#FBBF24] bg-[#2B2214]'
                          : isCurrentStep
                          ? 'border-[#FBBF24]/80 bg-[#262019]'
                          : 'border-[#3D352E] bg-[#29231E]'
                      }`}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <label
                          htmlFor={`scanned-${field.id}`}
                          className="block text-base sm:text-lg font-bold text-[#FBBF24]"
                        >
                          {field.label}
                        </label>
                        {isCurrentStep && (
                          <span className="text-xs font-bold text-[#FDE68A]">
                            Current step
                          </span>
                        )}
                      </div>
                      {field.sensitive && (
                        <p className="mb-1.5 text-sm font-semibold text-[#FDE68A]">
                          Private field · enter on device only (never spoken or sent to AI)
                        </p>
                      )}
                      <input
                        id={`scanned-${field.id}`}
                        type={
                          field.sensitive
                            ? 'password'
                            : field.type === 'email'
                            ? 'email'
                            : 'text'
                        }
                        value={scannedForm.values[field.id] || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setScannedForm((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  values: { ...prev.values, [field.id]: val },
                                }
                              : prev
                          );
                        }}
                        className="mt-1 min-h-[48px] w-full rounded-xl border border-[#4A4038] bg-[#141210] px-3.5 py-2 text-lg text-[#FAF6F0] focus:border-[#FBBF24]"
                      />
                    </div>
                  );
                })}
              </div>

              {pendingConfirmation === 'form' && scannedFormStage === 'confirming' ? (
                <div
                  role="alert"
                  className="rounded-2xl border border-[#FBBF24]/70 bg-[#2B2214] p-5 space-y-4"
                >
                  <p className="text-lg sm:text-xl font-bold text-[#FDE68A]">
                    {strings.askConfirmForm}
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={() => void handleConfirmFormButton()}
                      className="min-h-[52px] rounded-xl bg-[#FBBF24] px-6 py-2.5 text-lg font-bold text-[#141210] hover:bg-[#FCD34D] cursor-pointer"
                    >
                      Yes, submit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleCancelConfirmation()}
                      className="min-h-[52px] rounded-xl border border-[#4A4038] bg-[#29231E] px-6 py-2.5 text-lg font-bold text-[#FAF6F0] hover:border-[#FBBF24] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleManualReviewScanned()}
                  className="min-h-[52px] rounded-xl bg-[#FBBF24] px-6 py-3 text-lg font-bold text-[#141210] hover:bg-[#FCD34D] cursor-pointer"
                >
                  Review & Submit Scanned Form
                </button>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
