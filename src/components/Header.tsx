import { Mic, Loader2, Volume2, PauseCircle, Radio } from 'lucide-react';
import { useApp } from '../state/AppContext';
import { getStrings } from '../data/strings';

export function Header() {
  const { voiceStatus, usingBackupVoice, language, userName } = useApp();
  const strings = getStrings(language);

  const statusConfig = {
    listening: {
      label: strings.statusListening,
      ringClass: 'border-[#34D399]/60 bg-[#14261C] text-[#6EE7B7]',
      Icon: Mic,
    },
    processing: {
      label: strings.statusThinking,
      ringClass: 'border-[#FBBF24]/60 bg-[#2B2214] text-[#FDE68A]',
      Icon: Loader2,
    },
    speaking: {
      label: strings.statusSpeaking,
      ringClass: 'border-[#38BDF8]/60 bg-[#13222E] text-[#BAE6FD]',
      Icon: Volume2,
    },
    paused: {
      label: strings.statusPaused,
      ringClass: 'border-[#4A4038] bg-[#29231E] text-[#D6CFC5]',
      Icon: PauseCircle,
    },
    idle: {
      label: strings.statusIdle,
      ringClass: 'border-[#3D352E] bg-[#1F1B18] text-[#D6CFC5]',
      Icon: Radio,
    },
  }[voiceStatus];

  const StatusIcon = statusConfig.Icon;

  return (
    <header className="sticky top-0 z-30 border-b border-[#3D352E] bg-[#1A1714]/95 backdrop-blur-md">
      <div className="mx-auto flex min-h-[64px] max-w-6xl items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <div className="min-w-0 flex items-baseline gap-3">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-[#FBBF24] truncate">
            SwaraSaathi
          </h1>
          <span className="hidden sm:inline text-sm text-[#A89F94]">
            Your Voice. Your Independence.
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {userName.trim() && (
            <span className="hidden md:inline text-sm font-medium text-[#D6CFC5]">
              Namaste, <strong className="text-[#FAF6F0]">{userName.trim()}</strong>
            </span>
          )}

          {usingBackupVoice && (
            <span className="hidden sm:inline text-xs font-semibold text-[#FBBF24]">
              Backup voice
            </span>
          )}

          <div
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-sm sm:text-base font-bold ${statusConfig.ringClass}`}
          >
            <StatusIcon
              aria-hidden="true"
              className={`h-4 w-4 sm:h-5 sm:w-5 shrink-0 ${
                voiceStatus === 'processing' ? 'animate-spin' : ''
              }`}
            />
            <span>{statusConfig.label}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
