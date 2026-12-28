import React, { useState } from 'react';
import { Check, Coffee, Heart, MessageCircleHeart, Sparkles } from 'lucide-react';
import { THEME_STYLES } from '../data/defaultLetter';
import { LETTER_LIMITS, type LetterTheme, type ResponseChoice } from '../types';
import { playPlayfulBoop } from '../lib/sound';
import { TeddyIllustration } from './TeddyIllustration';

interface ForgivenessSectionProps {
  question: string;
  recipientName: string;
  senderName: string;
  theme: LetterTheme;
  savedChoice: ResponseChoice;
  savedNote: string;
  isPersisted: boolean;
  onSelectForgive: (note: string) => Promise<void>;
  onSelectOther: (choice: Exclude<ResponseChoice, 'pending' | 'forgiven'>, note: string) => Promise<void>;
  onReplayCelebration: () => void;
  soundEnabled: boolean;
}

const PLEADING_LINES = [
  'Wait... are you sure? Look at the teddy’s puppy eyes!',
  'Pretty please, with extra hugs and zero stubbornness?',
  'I promise to listen better and buy your favorite treat!',
  'Okay, I deserve a little pout... but I love you so much!',
];

const CHOICE_META: Record<
  Exclude<ResponseChoice, 'pending'>,
  { label: string; headline: string; subline: string }
> = {
  forgiven: {
    label: 'Forgive You',
    headline: 'You just made my whole heart smile!',
    subline: 'Thank you for forgiving me. I promise to keep proving how much you mean to me.',
  },
  treat: {
    label: 'Only with ice cream first',
    headline: 'Deal! Ice cream date is officially owed.',
    subline: 'Name the flavor and place — my treat, no excuses.',
  },
  hug: {
    label: 'Give me a big hug first',
    headline: 'Saving the warmest, tightest hug for you.',
    subline: 'No letting go until I see your sweetest smile again.',
  },
  thinking: {
    label: 'Still thinking about it...',
    headline: 'I understand. Take all the time you need.',
    subline: 'I am right here whenever you are ready to talk.',
  },
};

export const ForgivenessSection: React.FC<ForgivenessSectionProps> = ({
  question,
  recipientName,
  senderName,
  theme,
  savedChoice,
  savedNote,
  isPersisted,
  onSelectForgive,
  onSelectOther,
  onReplayCelebration,
  soundEnabled,
}) => {
  const styles = THEME_STYLES[theme];
  const [note, setNote] = useState(savedNote);
  const [activeChoice, setActiveChoice] = useState<ResponseChoice>(savedChoice);
  const [thinkingNudges, setThinkingNudges] = useState(0);
  const [nudgeOffset, setNudgeOffset] = useState({ x: 0, y: 0 });
  const [submitting, setSubmitting] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  const isForgiven = activeChoice === 'forgiven';
  const showCelebration = isForgiven;

  const forgiveScale = Math.min(1 + thinkingNudges * 0.05, 1.18);

  const handleForgiveClick = async () => {
    setSubmitting(true);
    setSaveMessage(null);
    setActiveChoice('forgiven');
    try {
      await onSelectForgive(note);
      if (isPersisted) {
        setSaveMessage(`Sent to ${senderName}!`);
      }
    } catch {
      setSaveMessage('Could not save right now, but your forgiveness is celebrated!');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCompromiseClick = async (choice: 'treat' | 'hug') => {
    if (soundEnabled) playPlayfulBoop();
    setSubmitting(true);
    setSaveMessage(null);
    setActiveChoice(choice);
    try {
      await onSelectOther(choice, note);
      if (isPersisted) {
        setSaveMessage(`Sent your cute reply to ${senderName}!`);
      }
    } catch {
      setSaveMessage('Could not save right now, please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleThinkingClick = async () => {
    if (soundEnabled) playPlayfulBoop();
    if (thinkingNudges < 3) {
      const next = thinkingNudges + 1;
      setThinkingNudges(next);
      const offsets = [
        { x: 18, y: -6 },
        { x: -16, y: 4 },
        { x: 10, y: -3 },
      ];
      setNudgeOffset(offsets[next - 1] ?? { x: 0, y: 0 });
      return;
    }
    setNudgeOffset({ x: 0, y: 0 });
    setSubmitting(true);
    setSaveMessage(null);
    setActiveChoice('thinking');
    try {
      await onSelectOther('thinking', note);
      if (isPersisted) {
        setSaveMessage(`Let ${senderName} know gently.`);
      }
    } catch {
      setSaveMessage('Could not save right now, please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (showCelebration) {
    return (
      <div className="animate-card-enter flex flex-1 flex-col items-center justify-center px-1 text-center">
        <TeddyIllustration
          variant="happy"
          alt="Happy cheering teddy bear celebrating forgiveness"
          cheering
          sizeClass="h-48 w-48 sm:h-52 sm:w-52"
        />

        <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium tracking-wide text-[#7c3aed]">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Thank you, {recipientName}</span>
        </div>

        <h2
          className={`font-display mt-1.5 text-2xl font-semibold leading-tight sm:text-[1.75rem] ${styles.ink}`}
          style={{ textWrap: 'balance' }}
        >
          {CHOICE_META.forgiven.headline}
        </h2>

        <p className={`mt-2.5 max-w-xs text-sm leading-relaxed ${styles.inkMuted}`}>
          {CHOICE_META.forgiven.subline}
        </p>

        {note.trim() && (
          <div className={`mt-4 w-full max-w-xs rounded-2xl border ${styles.hairline} bg-white/65 px-4 py-3 text-left`}>
            <p className={`text-[11px] font-medium ${styles.inkMuted}`}>Your note</p>
            <p className={`mt-0.5 text-sm leading-snug ${styles.ink}`}>{note.trim()}</p>
          </div>
        )}

        {saveMessage && (
          <p className={`mt-3 inline-flex items-center gap-1.5 text-xs font-medium ${styles.inkMuted}`}>
            <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            {saveMessage}
          </p>
        )}

        <button
          type="button"
          onClick={onReplayCelebration}
          className={`mt-5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-medium text-white shadow-sm transition-transform active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6f3396] ${styles.accent} ${styles.accentHover}`}
        >
          <Heart className="h-4 w-4 fill-white" aria-hidden="true" />
          Replay celebration
        </button>
      </div>
    );
  }

  return (
    <div className="animate-card-enter flex flex-1 flex-col items-center justify-center px-1 text-center">
      <TeddyIllustration
        variant={activeChoice === 'treat' ? 'bouquet' : activeChoice === 'hug' ? 'heart' : 'sorry'}
        alt="Cute plush teddy bear hoping for forgiveness"
        sizeClass="h-36 w-36 sm:h-40 sm:w-40"
      />

      <h2
        className={`font-display mt-3 text-[1.45rem] font-semibold leading-tight sm:text-2xl ${styles.ink}`}
        style={{ textWrap: 'balance' }}
      >
        {question}
      </h2>

      {thinkingNudges > 0 && activeChoice === 'pending' && (
        <p className={`mt-2 text-xs font-medium ${styles.inkMuted}`} role="status">
          {PLEADING_LINES[Math.min(thinkingNudges - 1, PLEADING_LINES.length - 1)]}
        </p>
      )}

      {activeChoice !== 'pending' && (
        <div
          className={`mt-2.5 w-full max-w-xs rounded-2xl border ${styles.hairline} bg-white/70 px-3.5 py-2 text-xs leading-relaxed ${styles.ink}`}
          role="status"
        >
          <span className="font-semibold">{CHOICE_META[activeChoice].headline}</span>{' '}
          <span className={styles.inkMuted}>{CHOICE_META[activeChoice].subline}</span>
        </div>
      )}

      {/* Optional sweet reply note */}
      <div className="mt-3.5 w-full max-w-xs">
        <label htmlFor="reply-note" className="sr-only">
          Leave a short note for {senderName}
        </label>
        <input
          id="reply-note"
          type="text"
          value={note}
          maxLength={LETTER_LIMITS.responseNoteMax}
          onChange={(e) => setNote(e.target.value)}
          placeholder={`Write a sweet note for ${senderName}... (optional)`}
          className={`min-h-[44px] w-full rounded-xl border ${styles.hairline} bg-white/75 px-3.5 text-sm ${styles.ink} placeholder:${styles.inkMuted}/60 focus:border-[#6f3396] focus:outline-none focus:ring-2 focus:ring-[#c084fc]/40`}
        />
      </div>

      {/* Playful multiple-choice options */}
      <div className="mt-3.5 flex w-full max-w-xs flex-col gap-2.5">
        <button
          type="button"
          disabled={submitting}
          onClick={() => void handleForgiveClick()}
          style={{ transform: `scale(${forgiveScale})` }}
          className={`inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl px-5 py-3 text-[15px] font-semibold text-white shadow-md transition-all duration-200 active:scale-95 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6f3396] ${styles.accent} ${styles.accentHover} ${
            thinkingNudges >= 2 ? 'animate-pulse-gentle' : ''
          }`}
        >
          <Heart className="h-4 w-4 fill-white" aria-hidden="true" />
          Forgive You
        </button>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleCompromiseClick('treat')}
            className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border ${styles.hairline} bg-white/70 px-3 py-2 text-xs font-medium ${styles.ink} transition-colors hover:bg-white active:scale-95 disabled:opacity-60 whitespace-nowrap`}
          >
            <Coffee className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Ice cream first</span>
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => void handleCompromiseClick('hug')}
            className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border ${styles.hairline} bg-white/70 px-3 py-2 text-xs font-medium ${styles.ink} transition-colors hover:bg-white active:scale-95 disabled:opacity-60 whitespace-nowrap`}
          >
            <MessageCircleHeart className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Big hug first</span>
          </button>
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={() => void handleThinkingClick()}
          style={{
            transform: `translate3d(${nudgeOffset.x}px, ${nudgeOffset.y}px, 0)`,
          }}
          className={`min-h-[44px] w-full rounded-xl px-4 py-2 text-xs font-medium ${styles.inkMuted} transition-transform duration-200 hover:bg-white/45 active:scale-95 disabled:opacity-60`}
        >
          {thinkingNudges < 3 ? 'Still thinking about it...' : 'I need a little more time'}
        </button>
      </div>

      {saveMessage && (
        <p className={`mt-2 inline-flex items-center gap-1.5 text-xs font-medium ${styles.inkMuted}`}>
          <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
          {saveMessage}
        </p>
      )}
    </div>
  );
};
