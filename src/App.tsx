import { useEffect, useRef } from 'react';
import { FileText, ShoppingBag, FileSearch, Home, AlertTriangle } from 'lucide-react';
import { AppProvider, PENSION_FIELDS, useApp, type TaskTab } from './state/AppContext';
import { Header } from './components/Header';
import { StartOverlay } from './components/StartOverlay';
import { HomePanel } from './components/HomePanel';
import { FormPanel } from './components/FormPanel';
import { ShoppingPanel } from './components/ShoppingPanel';
import { DocumentPanel } from './components/DocumentPanel';
import { HelpPanel } from './components/HelpPanel';
import { BottomBar } from './components/BottomBar';
import { VoiceEngine } from './lib/voice';
import { callBrain, callTts } from './lib/api';
import { dispatchBrainActions } from './lib/actions';
import { scrubDigitsForOtp } from './lib/validators';
import {
  EXIT_HELP_KEYWORDS,
  GREETING_EXACT,
  HELP_KEYWORDS,
  RESUME_KEYWORDS,
  STOP_KEYWORDS,
  getStrings,
  type LanguageCode,
} from './data/strings';

function SwaraSaathiShell() {
  const ctx = useApp();
  const latestCtxRef = useRef(ctx);
  latestCtxRef.current = ctx;

  const voiceEngineRef = useRef<VoiceEngine | null>(null);
  const micActiveRef = useRef(false);
  const formFileInputRef = useRef<HTMLInputElement | null>(null);
  const docFileInputRef = useRef<HTMLInputElement | null>(null);

  const speakMessage = async (
    text: string,
    lang?: LanguageCode,
    rememberAsQuestion = true
  ) => {
    const current = latestCtxRef.current;
    const effectiveLang =
      lang || (current.language === 'unknown' ? 'en-IN' : current.language);

    if (voiceEngineRef.current && micActiveRef.current) {
      await voiceEngineRef.current.speak(text, effectiveLang, rememberAsQuestion);
      return;
    }

    current.setVoiceStatus('speaking');
    try {
      const { audios } = await callTts(text, effectiveLang);
      if (audios.length > 0) {
        for (const b64 of audios) {
          await new Promise<void>((resolve) => {
            const audio = new Audio(`data:audio/wav;base64,${b64}`);
            audio.onended = () => resolve();
            audio.onerror = () => resolve();
            audio.play().catch(() => resolve());
          });
        }
        current.setVoiceStatus('idle');
        return;
      }
    } catch {
      // fall back to speechSynthesis
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      await new Promise<void>((resolve) => {
        try {
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = effectiveLang;
          u.onend = () => resolve();
          u.onerror = () => resolve();
          window.speechSynthesis.speak(u);
        } catch {
          resolve();
        }
      });
    }
    current.setVoiceStatus('idle');
  };

  const processUserInput = async (rawText: string) => {
    const current = latestCtxRef.current;
    const effectiveLang: LanguageCode =
      current.language === 'unknown' ? 'en-IN' : current.language;
    const strings = getStrings(effectiveLang);

    const isOtpStep =
      current.task === 'form' &&
      current.activeFormMode === 'pension' &&
      current.formStage === 'otp';

    const safeText = isOtpStep ? scrubDigitsForOtp(rawText) : rawText.trim();
    if (!safeText) return;

    const lower = safeText.toLowerCase();
    if (STOP_KEYWORDS.some((kw) => lower.includes(kw.toLowerCase()))) {
      current.addMessage('user', safeText);
      if (voiceEngineRef.current && micActiveRef.current) {
        await voiceEngineRef.current.pauseListening(true);
      } else {
        current.setVoiceStatus('paused');
        await speakMessage(strings.listeningPaused, effectiveLang, false);
      }
      return;
    }

    if (
      current.voiceStatus === 'paused' &&
      RESUME_KEYWORDS.some((kw) => lower.includes(kw.toLowerCase()))
    ) {
      current.addMessage('user', safeText);
      if (voiceEngineRef.current && micActiveRef.current) {
        await voiceEngineRef.current.resumeListening();
      } else {
        current.setVoiceStatus('idle');
        await speakMessage(strings.resumingListening, effectiveLang, false);
      }
      return;
    }

    const normalizedCmd = lower.replace(/[.,!?।]+/g, '').trim();

    if (EXIT_HELP_KEYWORDS.some((kw) => lower.includes(kw.toLowerCase()))) {
      current.addMessage('user', safeText);
      current.setHelpMode(false);
      current.addMessage('assistant', strings.helpExit);
      await speakMessage(strings.helpExit, effectiveLang, true);
      return;
    }

    if (
      !current.helpMode &&
      HELP_KEYWORDS.some((kw) => normalizedCmd === kw.toLowerCase())
    ) {
      current.addMessage('user', safeText);
      current.setHelpMode(true);
      current.setHelpTopic('voice');
      current.addMessage('assistant', strings.helpIntro);
      await speakMessage(strings.helpIntro, effectiveLang, true);
      return;
    }

    if (
      current.helpMode &&
      (normalizedCmd === 'next' ||
        normalizedCmd === 'next topic' ||
        normalizedCmd === 'अगला' ||
        normalizedCmd === 'ಮುಂದಿನದು')
    ) {
      current.addMessage('user', safeText);
      const nextTopic =
        current.helpTopic === 'voice'
          ? 'form'
          : current.helpTopic === 'form'
          ? 'shopping'
          : 'voice';
      current.setHelpTopic(nextTopic);
      const nextText =
        nextTopic === 'voice'
          ? strings.helpVoice
          : nextTopic === 'form'
          ? strings.helpForm
          : strings.helpShopping;
      current.addMessage('assistant', nextText);
      await speakMessage(nextText, effectiveLang, true);
      return;
    }

    const AFFIRMATIVE_READY_SET = new Set([
      'yes',
      'yeah',
      'yep',
      'ok',
      'okay',
      'sure',
      'ready',
      'start',
      'begin',
      'yes ready',
      'i am ready',
      'haan',
      'han',
      'ha',
      'ji',
      'ಹೌದು',
      'ಸರಿ',
      'ಹೂಂ',
      'ಪ್ರಾರಂಭಿಸಿ',
      'ஆம்',
      'சரி',
      'అవును',
      'సరే',
      'হ্যাঁ',
      'ঠিক আছে',
      'हो',
      'होय',
      'तयार',
    ]);

    if (
      current.task === 'form' &&
      current.awaitingFormReady &&
      !current.helpMode &&
      AFFIRMATIVE_READY_SET.has(normalizedCmd)
    ) {
      current.addMessage('user', safeText);
      current.clearToast();
      const dispatched = dispatchBrainActions(
        [{ type: 'confirm_form_ready' }],
        current,
        current.cart
      );
      const replyText = dispatched.speechOverride || strings.pleaseRepeat;
      current.addMessage('assistant', replyText);
      await speakMessage(replyText, dispatched.effectiveLanguage, true);
      return;
    }

    const READ_FORM_SET = new Set([
      'read form',
      'read the form',
      'read my form',
      'read this form',
      'read out the form',
      'ಫಾರ್ಮ್ ಓದು',
      'ಫಾರ್ಮ್ ಓದಿ',
      'फॉर्म पढ़ो',
      'फॉर्म पढ़ें',
    ]);

    if (!current.helpMode && READ_FORM_SET.has(normalizedCmd)) {
      current.addMessage('user', safeText);
      current.clearToast();
      const dispatched = dispatchBrainActions(
        [{ type: 'read_form' }],
        current,
        current.cart
      );
      const replyText = dispatched.speechOverride || strings.pleaseRepeat;
      current.addMessage('assistant', replyText);
      await speakMessage(replyText, dispatched.effectiveLanguage, true);
      return;
    }

    current.addMessage('user', safeText);

    if (voiceEngineRef.current && micActiveRef.current) {
      voiceEngineRef.current.setProcessing();
    } else {
      current.setVoiceStatus('processing');
    }

    try {
      const historyForBrain = [
        ...current.messages.slice(-11).map((m) => ({
          role: m.role,
          text: m.text,
        })),
        { role: 'user' as const, text: safeText },
      ];

      const appState = current.buildBrainAppState();
      const brainRes = await callBrain(
        {
          language: current.language,
          history: historyForBrain,
          appState,
        },
        () => {
          current.showToast(strings.networkError, 'error');
        }
      );

      const latest = latestCtxRef.current;
      latest.clearToast();
      const dispatched = dispatchBrainActions(
        brainRes.actions,
        latest,
        latest.cart
      );

      let replyText = dispatched.speechOverride || brainRes.speech;
      if (dispatched.repeatLast) {
        const lastAssistant = [...latest.messages]
          .reverse()
          .find((m) => m.role === 'assistant');
        replyText = lastAssistant?.text || strings.pleaseRepeat;
      }

      if (!replyText.trim()) {
        replyText = getStrings(dispatched.effectiveLanguage).pleaseRepeat;
      }

      latest.addMessage('assistant', replyText);

      if (dispatched.shouldPauseVoice && voiceEngineRef.current && micActiveRef.current) {
        await voiceEngineRef.current.pauseListening(true);
      } else {
        await speakMessage(replyText, dispatched.effectiveLanguage, true);
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : strings.networkFailed;
      current.showToast(msg, 'error');
      const fallbackText = strings.networkFailed;
      current.addMessage('assistant', fallbackText);
      await speakMessage(fallbackText, effectiveLang, false);
    }
  };

  useEffect(() => {
    const engine = new VoiceEngine({
      getLanguage: () => latestCtxRef.current.language,
      onStateChange: (state) => {
        latestCtxRef.current.setVoiceStatus(state);
      },
      onBackupModeChange: (usingBackup) => {
        latestCtxRef.current.setUsingBackupVoice(usingBackup);
      },
      onMicDenied: (denied) => {
        latestCtxRef.current.setMicDenied(denied);
      },
      onTranscript: async (transcript) => {
        await processUserInput(transcript);
      },
      onErrorToast: (msg) => {
        latestCtxRef.current.showToast(msg, 'error');
      },
      onFocusTextInput: () => {
        latestCtxRef.current.focusTextInput();
      },
      onPauseRequestedByVoice: () => {
        const lang = latestCtxRef.current.language;
        latestCtxRef.current.addMessage('assistant', getStrings(lang).listeningPaused);
      },
      onResumeRequestedByVoice: () => {
        const lang = latestCtxRef.current.language;
        latestCtxRef.current.addMessage('assistant', getStrings(lang).resumingListening);
      },
    });
    voiceEngineRef.current = engine;

    return () => {
      engine.destroy();
      voiceEngineRef.current = null;
      micActiveRef.current = false;
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key !== 'u' && e.key !== 'U') return;

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        target?.isContentEditable
      ) {
        return;
      }

      const current = latestCtxRef.current;
      if (!current.hasStarted) return;

      if (current.task === 'form') {
        e.preventDefault();
        formFileInputRef.current?.click();
      } else if (current.task === 'document') {
        e.preventDefault();
        docFileInputRef.current?.click();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const resolveInitialGreeting = (): { text: string; lang: LanguageCode } => {
    const savedName = ctx.userName.trim();
    const savedLang: LanguageCode =
      ctx.language === 'unknown' ? 'en-IN' : ctx.language;
    const strings = getStrings(savedLang);

    if (!savedName) {
      return {
        text: ctx.language === 'unknown' ? GREETING_EXACT : strings.askNameFirst,
        lang: savedLang,
      };
    }

    return {
      text: strings.welcomeBackNamed(savedName, ctx.language === 'unknown'),
      lang: savedLang,
    };
  };

  const handleStartVoiceSession = async () => {
    if (!voiceEngineRef.current) return;
    const { text, lang } = resolveInitialGreeting();
    ctx.setMicDenied(false);
    ctx.clearMessages();
    ctx.setAwaitingFormReady(false);
    ctx.setHasStarted(true);
    ctx.addMessage('assistant', text);
    const ok = await voiceEngineRef.current.startSession(text, lang);
    if (ok) {
      micActiveRef.current = true;
    } else {
      micActiveRef.current = false;
      ctx.setHasStarted(false);
    }
  };

  const handleContinueTypingOnly = () => {
    const { text } = resolveInitialGreeting();
    ctx.clearMessages();
    ctx.setAwaitingFormReady(false);
    ctx.setHasStarted(true);
    ctx.setVoiceStatus('idle');
    micActiveRef.current = false;
    ctx.addMessage('assistant', text);
    window.setTimeout(() => ctx.focusTextInput(), 100);
  };

  const handleTogglePause = async () => {
    const effectiveLang: LanguageCode =
      ctx.language === 'unknown' ? 'en-IN' : ctx.language;

    if (!micActiveRef.current) {
      await handleStartVoiceSession();
      return;
    }

    if (ctx.voiceStatus === 'paused') {
      await voiceEngineRef.current?.resumeListening();
    } else {
      await voiceEngineRef.current?.pauseListening(true);
      ctx.addMessage('assistant', getStrings(effectiveLang).listeningPaused);
    }
  };

  const handleLanguageChange = async (code: LanguageCode) => {
    ctx.setLanguage(code);
    const strings = getStrings(code);
    const msg = strings.languageConfirmed;
    ctx.addMessage('assistant', msg);
    await speakMessage(msg, code, true);
  };

  const handleToggleHelp = async () => {
    const effectiveLang: LanguageCode =
      ctx.language === 'unknown' ? 'en-IN' : ctx.language;
    const strings = getStrings(effectiveLang);

    if (ctx.helpMode) {
      ctx.setHelpMode(false);
      ctx.addMessage('assistant', strings.helpExit);
      await speakMessage(strings.helpExit, effectiveLang, true);
    } else {
      ctx.setHelpMode(true);
      ctx.setHelpTopic('voice');
      ctx.addMessage('assistant', strings.helpIntro);
      await speakMessage(strings.helpIntro, effectiveLang, true);
    }
  };

  const handleEraseSavedData = async () => {
    if (voiceEngineRef.current && micActiveRef.current) {
      await voiceEngineRef.current.pauseListening(false);
      micActiveRef.current = false;
    }
    ctx.eraseAllSavedData();
    ctx.showToast('All saved data erased. Ready for a fresh start.', 'info');
  };

  const handleSelectTask = async (id: TaskTab) => {
    ctx.setTask(id);
    const effectiveLang: LanguageCode =
      ctx.language === 'unknown' ? 'en-IN' : ctx.language;
    const strings = getStrings(effectiveLang);

    let msg = '';
    if (id === 'form') {
      if (
        ctx.activeFormMode === 'scanned' &&
        ctx.scannedForm &&
        ctx.scannedFormStage === 'filling'
      ) {
        const safeFields = ctx.scannedForm.fields.filter((f) => !f.sensitive);
        const hasSensitive = ctx.scannedForm.fields.some((f) => f.sensitive);
        const missingIdx = safeFields.findIndex(
          (f) => !ctx.scannedForm?.values[f.id]?.trim()
        );
        if (missingIdx >= 0) {
          ctx.setAwaitingFormReady(true);
          msg = strings.scannedFormOpenedAskReady(
            ctx.scannedForm.title,
            ctx.scannedForm.purpose,
            safeFields.length,
            hasSensitive
          );
        } else if (safeFields.length > 0) {
          const summary = safeFields
            .map(
              (f) =>
                `${f.label}: ${ctx.scannedForm?.values[f.id]?.trim() || strings.formEmptyVal}`
            )
            .join(', ');
          ctx.setPendingConfirmation('form');
          ctx.setScannedFormStage('confirming');
          msg = strings.formReviewSummary(summary);
        } else {
          msg = strings.tabFormAnnounce;
        }
      } else if (ctx.activeFormMode === 'pension' && ctx.formStage === 'filling') {
        const missingIdx = PENSION_FIELDS.findIndex(
          (f) => !ctx.pensionValues[f.id]?.trim()
        );
        if (missingIdx >= 0) {
          const fieldNamesList = PENSION_FIELDS.map(
            (f) => strings.pensionFieldLabels[f.id]
          ).join(', ');
          ctx.setAwaitingFormReady(true);
          msg = strings.formOpenedAskReady(
            strings.formTitlePension,
            PENSION_FIELDS.length,
            fieldNamesList
          );
        } else {
          const summary = PENSION_FIELDS.map(
            (f) =>
              `${strings.pensionFieldLabels[f.id]}: ${
                ctx.pensionValues[f.id]?.trim() || strings.formEmptyVal
              }`
          ).join(', ');
          ctx.setPendingConfirmation('form');
          ctx.setFormStage('confirming');
          msg = strings.formReviewSummary(summary);
        }
      } else {
        msg = strings.tabFormAnnounce;
      }
    } else if (id === 'shopping') {
      msg = strings.tabShoppingAnnounce;
    } else if (id === 'document') {
      msg = strings.tabDocumentAnnounce;
    } else {
      msg = strings.tabHomeAnnounce;
    }

    ctx.addMessage('assistant', msg);
    await speakMessage(msg, effectiveLang, true);
  };

  const navItems: Array<{
    id: TaskTab;
    label: string;
    shortLabel: string;
    Icon: typeof Home;
  }> = [
    { id: 'home', label: 'Home', shortLabel: 'Home', Icon: Home },
    { id: 'form', label: 'Fill form', shortLabel: 'Forms', Icon: FileText },
    { id: 'shopping', label: 'Shop', shortLabel: 'Shop', Icon: ShoppingBag },
    { id: 'document', label: 'Read document', shortLabel: 'Docs', Icon: FileSearch },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#141210] text-[#FAF6F0]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[#FBBF24] focus:px-4 focus:py-3 focus:text-lg focus:font-bold focus:text-[#141210]"
      >
        Skip to main content
      </a>

      <Header />

      {ctx.toast && (
        <div
          role="alert"
          className="mx-auto mt-4 flex w-full max-w-6xl items-center gap-3 px-4 sm:px-6"
        >
          <div
            className={`flex w-full items-center gap-3 rounded-xl border p-4 text-base sm:text-lg font-bold ${
              ctx.toast.type === 'error'
                ? 'border-[#F87171]/60 bg-[#2E1618] text-[#FEE2E2]'
                : 'border-[#FBBF24]/60 bg-[#2B2214] text-[#FDE68A]'
            }`}
          >
            <AlertTriangle
              className="h-5 w-5 shrink-0 text-[#FBBF24]"
              aria-hidden="true"
            />
            <span>{ctx.toast.message}</span>
          </div>
        </div>
      )}

      <main
        id="main-content"
        className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 pb-24 md:pb-10 space-y-6"
      >
        {!ctx.hasStarted ? (
          <StartOverlay
            onStartVoice={() => void handleStartVoiceSession()}
            onContinueTypingOnly={handleContinueTypingOnly}
          />
        ) : (
          <>
            {/* Desktop Top Navigation */}
            <nav
              aria-label="Task selection"
              className="hidden md:grid grid-cols-4 gap-3"
            >
              {navItems.map(({ id, label, Icon }) => {
                const active = ctx.task === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => void handleSelectTask(id)}
                    className={`flex min-h-[56px] items-center justify-center gap-2.5 rounded-2xl border px-4 py-3 text-lg font-bold transition-colors cursor-pointer ${
                      active
                        ? 'border-[#FBBF24] bg-[#FBBF24] text-[#141210]'
                        : 'border-[#3D352E] bg-[#1F1B18] text-[#FAF6F0] hover:border-[#FBBF24]/70 hover:text-[#FBBF24]'
                    }`}
                  >
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>

            {ctx.helpMode && <HelpPanel onSpeak={speakMessage} />}

            {ctx.task === 'home' && <HomePanel onSelectTask={handleSelectTask} />}
            {ctx.task === 'form' && (
              <FormPanel
                onSpeak={speakMessage}
                fileInputRef={formFileInputRef}
              />
            )}
            {ctx.task === 'shopping' && (
              <ShoppingPanel onSpeak={speakMessage} />
            )}
            {ctx.task === 'document' && (
              <DocumentPanel
                onSpeak={speakMessage}
                fileInputRef={docFileInputRef}
              />
            )}

            <BottomBar
              onSendText={processUserInput}
              onTogglePause={handleTogglePause}
              onLanguageChange={handleLanguageChange}
              onToggleHelp={handleToggleHelp}
              onEraseSavedData={handleEraseSavedData}
            />
          </>
        )}
      </main>

      {/* Mobile App-Style Fixed Bottom Thumb Navigation */}
      {ctx.hasStarted && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 grid h-16 grid-cols-4 border-t border-[#3D352E] bg-[#1A1714]/95 backdrop-blur-md pb-safe"
        >
          {navItems.map(({ id, shortLabel, Icon }) => {
            const active = ctx.task === id;
            return (
              <button
                key={id}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => void handleSelectTask(id)}
                className={`flex flex-col items-center justify-center gap-1 text-xs font-bold transition-colors cursor-pointer ${
                  active ? 'text-[#FBBF24]' : 'text-[#A89F94] hover:text-[#FAF6F0]'
                }`}
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>{shortLabel}</span>
              </button>
            );
          })}
        </nav>
      )}

      <footer className="hidden md:block border-t border-[#3D352E] bg-[#141210] px-4 py-4 text-center text-sm text-[#A89F94]">
        SwaraSaathi · Your Voice. Your Independence.
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <SwaraSaathiShell />
    </AppProvider>
  );
}
