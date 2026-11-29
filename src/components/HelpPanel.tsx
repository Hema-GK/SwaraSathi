import { HelpCircle, Mic, FileText, ShoppingBag, ArrowRight, X } from 'lucide-react';
import { useApp, type HelpTopic } from '../state/AppContext';
import { getStrings, type LanguageCode } from '../data/strings';

interface HelpPanelProps {
  onSpeak: (text: string, lang?: LanguageCode, remember?: boolean) => Promise<void>;
}

const TOPICS: Array<{
  id: HelpTopic;
  step: string;
  label: string;
  Icon: typeof Mic;
}> = [
  { id: 'voice', step: '1 of 3', label: 'Voice Control', Icon: Mic },
  { id: 'form', step: '2 of 3', label: 'Form Scanning', Icon: FileText },
  { id: 'shopping', step: '3 of 3', label: 'Shopping', Icon: ShoppingBag },
];

export function HelpPanel({ onSpeak }: HelpPanelProps) {
  const {
    language,
    helpMode,
    setHelpMode,
    helpTopic,
    setHelpTopic,
    addMessage,
  } = useApp();

  if (!helpMode) return null;

  const effectiveLang: LanguageCode = language === 'unknown' ? 'en-IN' : language;
  const strings = getStrings(effectiveLang);

  const topicText: Record<HelpTopic, string> = {
    voice: strings.helpVoice,
    form: strings.helpForm,
    shopping: strings.helpShopping,
  };

  const currentIdx = TOPICS.findIndex((t) => t.id === helpTopic);
  const currentTopic = TOPICS[currentIdx >= 0 ? currentIdx : 0];

  const handleSelectTopic = async (topic: HelpTopic) => {
    setHelpTopic(topic);
    const spoken = topicText[topic];
    addMessage('assistant', spoken);
    await onSpeak(spoken, effectiveLang, true);
  };

  const handleNextTopic = async () => {
    const nextIdx = (currentIdx + 1) % TOPICS.length;
    const nextTopic = TOPICS[nextIdx];
    await handleSelectTopic(nextTopic.id);
  };

  const handleExitHelp = async () => {
    setHelpMode(false);
    addMessage('assistant', strings.helpExit);
    await onSpeak(strings.helpExit, effectiveLang, true);
  };

  return (
    <section
      role="region"
      aria-label="Interactive Help Guide"
      aria-live="polite"
      className="rounded-2xl border border-[#FBBF24]/70 bg-[#1F1B18] p-5 sm:p-6 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <HelpCircle className="h-7 w-7 text-[#FBBF24] shrink-0" aria-hidden="true" />
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-[#FBBF24] font-mono-num">
              Help Mode · {currentTopic.step}: {currentTopic.label}
            </h2>
            <p className="text-base text-[#D6CFC5]">
              Ask any question by voice or say &ldquo;Next&rdquo; or &ldquo;Exit help&rdquo;.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void handleExitHelp()}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#FBBF24] px-4 py-2 text-base font-bold text-[#141210] hover:bg-[#FCD34D] cursor-pointer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
          <span>Exit help</span>
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3" role="group" aria-label="Help topics">
        {TOPICS.map(({ id, label, Icon }) => {
          const active = helpTopic === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => void handleSelectTopic(id)}
              className={`flex min-h-[52px] items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-base sm:text-lg font-bold transition-colors cursor-pointer ${
                active
                  ? 'border-[#FBBF24] bg-[#FBBF24] text-[#141210]'
                  : 'border-[#4A4038] bg-[#29231E] text-[#FAF6F0] hover:border-[#FBBF24] hover:text-[#FBBF24]'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-[#3D352E] bg-[#29231E] p-4 sm:p-5">
        <p className="text-lg sm:text-xl leading-relaxed text-[#FAF6F0]">
          {topicText[helpTopic]}
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => void handleNextTopic()}
          className="inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-[#FBBF24]/70 bg-[#29231E] px-5 py-2.5 text-base font-bold text-[#FBBF24] hover:bg-[#FBBF24] hover:text-[#141210] transition-colors cursor-pointer"
        >
          <span>Next topic</span>
          <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
