import { Mic, RotateCcw, Keyboard, Trash2, FileText, ShoppingBag, FileSearch } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { getStrings } from '../data/strings';

interface StartOverlayProps {
  onStartVoice: () => void;
  onContinueTypingOnly: () => void;
}

export function StartOverlay({
  onStartVoice,
  onContinueTypingOnly,
}: StartOverlayProps) {
  const { micDenied, language, userName, eraseAllSavedData } = useApp();
  const strings = getStrings(language);
  const trimmedName = userName.trim();

  const capabilities = [
    {
      Icon: FileText,
      title: 'Voice Form Filling',
      desc: 'Guided field-by-field help & paper form scanning',
    },
    {
      Icon: ShoppingBag,
      title: 'Grocery Shopping',
      desc: 'Search in 7 languages & compare prices per unit',
    },
    {
      Icon: FileSearch,
      title: 'Document Reader',
      desc: 'Clear summaries of bills, amounts & deadlines',
    },
  ];

  return (
    <section
      aria-label="Start voice session"
      className="mx-auto my-4 sm:my-8 max-w-3xl px-1 sm:px-4"
    >
      <div className="rounded-3xl border border-[#3D352E] bg-[#1F1B18] p-6 sm:p-10 shadow-2xl shadow-black/40 space-y-7">
        <div className="space-y-3">
          <p className="text-sm font-semibold uppercase tracking-wider text-[#FBBF24]">
            Voice-First Assistant · 7 Indian Languages
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-[#FAF6F0]">
            {trimmedName ? `Welcome back, ${trimmedName}` : 'Namaste. Meet SwaraSaathi.'}
          </h2>
          <p className="text-lg sm:text-xl leading-relaxed text-[#D6CFC5]">
            {trimmedName
              ? 'Press the button below or press Enter or Space. I will greet you in your language and listen hands-free.'
              : 'Press the button below or press Enter or Space. I will ask your name first, remember you next time, and listen automatically.'}
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {capabilities.map(({ Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-[#3D352E] bg-[#29231E] p-4 space-y-1.5"
            >
              <Icon className="h-6 w-6 text-[#FBBF24]" aria-hidden="true" />
              <h3 className="text-base font-bold text-[#FAF6F0]">{title}</h3>
              <p className="text-sm text-[#A89F94] leading-snug">{desc}</p>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <button
            type="button"
            autoFocus
            aria-label="Start voice session"
            onClick={onStartVoice}
            className="flex min-h-[76px] sm:min-h-[84px] w-full items-center justify-center gap-4 rounded-2xl bg-[#FBBF24] px-6 py-4 text-xl sm:text-2xl font-bold text-[#141210] hover:bg-[#FCD34D] active:scale-[0.99] transition-all cursor-pointer shadow-lg shadow-[#FBBF24]/15"
          >
            <Mic className="h-7 w-7 shrink-0" aria-hidden="true" />
            <span>Start voice session</span>
          </button>

          {micDenied && (
            <div
              role="alert"
              className="rounded-2xl border border-[#F87171]/60 bg-[#2E1618] p-5 space-y-4"
            >
              <p className="text-lg font-semibold text-[#FEE2E2]">{strings.micDenied}</p>
              <button
                type="button"
                onClick={onStartVoice}
                className="inline-flex min-h-[52px] items-center gap-2.5 rounded-xl border border-[#FBBF24] bg-[#1F1B18] px-5 py-2.5 text-lg font-bold text-[#FBBF24] hover:bg-[#29231E] cursor-pointer"
              >
                <RotateCcw className="h-5 w-5" aria-hidden="true" />
                <span>Retry microphone</span>
              </button>
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button
              type="button"
              onClick={onContinueTypingOnly}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#4A4038] bg-[#29231E] px-5 py-2.5 text-base font-semibold text-[#FAF6F0] hover:border-[#FBBF24] hover:text-[#FBBF24] transition-colors cursor-pointer"
            >
              <Keyboard className="h-5 w-5" aria-hidden="true" />
              <span>Continue without microphone (type instead)</span>
            </button>

            {(trimmedName || language !== 'unknown') && (
              <button
                type="button"
                onClick={eraseAllSavedData}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#4A4038] bg-[#29231E] px-4 py-2.5 text-base font-medium text-[#FCA5A5] hover:border-[#F87171] transition-colors cursor-pointer"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Erase saved data</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
