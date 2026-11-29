import { FileText, ShoppingBag, FileSearch, CalendarClock, ArrowRight } from 'lucide-react';
import { useApp, type TaskTab } from '../state/AppContext';

interface HomePanelProps {
  onSelectTask?: (task: TaskTab) => void | Promise<void>;
}

export function HomePanel({ onSelectTask }: HomePanelProps) {
  const { setTask, userName } = useApp();
  const trimmedName = userName.trim();

  const cards = [
    {
      title: 'Fill Forms by Voice',
      desc: 'Step-by-step guided Pension demo form, or upload a paper form photo or PDF.',
      actionLabel: 'Open Fill form',
      task: 'form' as const,
      Icon: FileText,
    },
    {
      title: 'Shop Groceries',
      desc: 'Browse 40+ Indian essentials, compare unit prices aloud, and manage your cart.',
      actionLabel: 'Open Shop',
      task: 'shopping' as const,
      Icon: ShoppingBag,
    },
    {
      title: 'Read Documents',
      desc: 'Upload any bill, letter, or PDF to hear a summary, amounts, and due dates.',
      actionLabel: 'Open Read document',
      task: 'document' as const,
      Icon: FileSearch,
    },
  ];

  return (
    <section aria-label="Home overview" className="space-y-6">
      <div className="rounded-2xl border border-[#3D352E] bg-[#1F1B18] p-5 sm:p-7">
        <h2 className="text-2xl sm:text-3xl font-bold text-[#FBBF24]">
          {trimmedName
            ? `How can I help you today, ${trimmedName}?`
            : 'How I Can Help You Today'}
        </h2>
        <p className="mt-2 text-lg sm:text-xl leading-relaxed text-[#D6CFC5]">
          Speak naturally in Hindi, English, Kannada, Tamil, Telugu, Bengali, or Marathi. You can switch languages or interrupt me anytime.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.Icon;
          return (
            <div
              key={card.task}
              className="flex flex-col justify-between rounded-2xl border border-[#3D352E] bg-[#1F1B18] p-5 sm:p-6 space-y-5 hover:border-[#FBBF24]/70 hover:bg-[#241F1B] transition-colors"
            >
              <div className="space-y-3">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#29231E] text-[#FBBF24]">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-bold text-[#FAF6F0]">{card.title}</h3>
                <p className="text-base sm:text-lg leading-relaxed text-[#D6CFC5]">
                  {card.desc}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onSelectTask ? void onSelectTask(card.task) : setTask(card.task)
                }
                className="inline-flex min-h-[52px] w-full items-center justify-between rounded-xl border border-[#4A4038] bg-[#29231E] px-4 py-3 text-lg font-bold text-[#FBBF24] hover:border-[#FBBF24] hover:bg-[#FBBF24] hover:text-[#141210] transition-colors cursor-pointer"
              >
                <span>{card.actionLabel}</span>
                <ArrowRight className="h-5 w-5 shrink-0" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex items-start gap-4 rounded-2xl border border-[#3D352E] bg-[#1A1714] p-5">
        <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#29231E] text-[#A89F94]">
          <CalendarClock className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <h3 className="text-lg font-bold text-[#FAF6F0]">Bookings · Coming Soon</h3>
          <p className="mt-0.5 text-base text-[#A89F94]">
            Train, cab, and appointment bookings are planned for an upcoming release.
          </p>
        </div>
      </div>
    </section>
  );
}
