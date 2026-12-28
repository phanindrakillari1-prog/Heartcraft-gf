import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Link2,
  LogOut,
  Pause,
  Pencil,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DEFAULT_LETTER, THEME_STYLES } from './data/defaultLetter';
import { auth, googleProvider } from './lib/firebase';
import {
  createShareableLetter,
  fetchLetterById,
  isValidLetterId,
  LetterOfflineError,
  submitLetterResponse,
  updateOwnedLetter,
} from './lib/letterService';
import { playForgivenessChime, playSoftNote } from './lib/sound';
import { type ApologyLetter, type ResponseChoice } from './types';
import { ConfettiHearts } from './components/ConfettiHearts';
import { CustomizeModal } from './components/CustomizeModal';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingCharms } from './components/FloatingCharms';
import { ForgivenessSection } from './components/ForgivenessSection';
import { ShareSheet } from './components/ShareSheet';
import { TeddyIllustration } from './components/TeddyIllustration';

const CHAPTERS = [
  { id: 0, label: 'Opening' },
  { id: 1, label: 'From My Heart' },
  { id: 2, label: 'My Promises' },
  { id: 3, label: 'One Question' },
] as const;

const RESPONSE_SUMMARY: Record<Exclude<ResponseChoice, 'pending'>, string> = {
  forgiven: 'She forgave you',
  treat: 'Asked for ice cream first',
  hug: 'Asked for a big hug first',
  thinking: 'Asked for a little time',
};

function ApologyApp() {
  const [letter, setLetter] = useState<ApologyLetter>(DEFAULT_LETTER);
  const [loadingLetter, setLoadingLetter] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [connectionError, setConnectionError] = useState<string | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [step, setStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);

  const [typedOpening, setTypedOpening] = useState('');
  const [typedBody, setTypedBody] = useState('');

  const [showConfetti, setShowConfetti] = useState(false);
  const [confettiKey, setConfettiKey] = useState(0);

  const [showCustomize, setShowCustomize] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [creatingQuickLink, setCreatingQuickLink] = useState(false);

  const styles = THEME_STYLES[letter.theme];

  // Track Firebase auth state (optional sign-in for editing own saved letters)
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return unsub;
  }, []);

  const loadLetterFromUrl = useCallback(async () => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('letter');
    if (!id) return;
    if (!isValidLetterId(id)) {
      setNotFound(true);
      setConnectionError(null);
      return;
    }

    setLoadingLetter(true);
    setConnectionError(null);
    setNotFound(false);
    try {
      const found = await fetchLetterById(id);
      if (found) {
        setLetter(found);
        setNotFound(false);
      } else {
        setNotFound(true);
      }
    } catch (err) {
      if (err instanceof LetterOfflineError) {
        setConnectionError(err.message);
      } else {
        setConnectionError('Could not load this letter right now. Please try again.');
      }
    } finally {
      setLoadingLetter(false);
    }
  }, []);

  // Load shared letter from ?letter=<id> query param on mount (no login required)
  useEffect(() => {
    void loadLetterFromUrl();
  }, [loadLetterFromUrl]);

  // Typewriter for Chapter 0 (Opening)
  useEffect(() => {
    if (step !== 0) return;
    const target = letter.openingLine;
    if (!isPlaying) return;
    if (typedOpening.length >= target.length) return;

    const timer = window.setTimeout(() => {
      setTypedOpening(target.slice(0, typedOpening.length + 1));
    }, 34);

    return () => window.clearTimeout(timer);
  }, [step, isPlaying, typedOpening, letter.openingLine]);

  // Typewriter for Chapter 1 (Heartfelt Letter)
  useEffect(() => {
    if (step !== 1) return;
    const target = letter.letterBody;
    if (!isPlaying) return;
    if (typedBody.length >= target.length) return;

    const stepSize = target.length > 350 ? 2 : 1;
    const timer = window.setTimeout(() => {
      setTypedBody(target.slice(0, typedBody.length + stepSize));
    }, 24);

    return () => window.clearTimeout(timer);
  }, [step, isPlaying, typedBody, letter.letterBody]);

  // Reset typewriter when letter content changes
  useEffect(() => {
    setTypedOpening('');
    setTypedBody('');
  }, [letter.id, letter.openingLine, letter.letterBody]);

  const goToStep = useCallback(
    (nextStep: number) => {
      const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, nextStep));
      setStep(clamped);
      if (soundEnabled && clamped !== step) {
        playSoftNote(440 + clamped * 60, 0.16, 0.025);
      }
    },
    [soundEnabled, step]
  );

  // Keyboard navigation (left/right arrows & space to pause/resume)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showCustomize || showShare) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') goToStep(step + 1);
      if (e.key === 'ArrowLeft') goToStep(step - 1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [step, goToStep, showCustomize, showShare]);

  const triggerCelebration = useCallback(() => {
    setConfettiKey((k) => k + 1);
    setShowConfetti(true);
    if (soundEnabled) playForgivenessChime();
    window.setTimeout(() => setShowConfetti(false), 4500);
  }, [soundEnabled]);

  const handleSelectForgive = async (note: string) => {
    triggerCelebration();
    setLetter((prev) => ({
      ...prev,
      responseChoice: 'forgiven',
      responseNote: note.trim(),
    }));
    if (letter.id) {
      await submitLetterResponse(letter.id, 'forgiven', note);
    }
  };

  const handleSelectOther = async (
    choice: Exclude<ResponseChoice, 'pending' | 'forgiven'>,
    note: string
  ) => {
    setLetter((prev) => ({
      ...prev,
      responseChoice: choice,
      responseNote: note.trim(),
    }));
    if (letter.id) {
      await submitLetterResponse(letter.id, choice, note);
    }
  };

  const handleSaveCustomLetter = async (
    draft: Omit<
      ApologyLetter,
      'id' | 'ownerId' | 'createdAt' | 'updatedAt' | 'respondedAt' | 'responseChoice' | 'responseNote'
    >,
    mode: 'create' | 'update'
  ) => {
    if (mode === 'update' && letter.id && currentUser && letter.ownerId === currentUser.uid) {
      await updateOwnedLetter(letter.id, draft);
      setLetter((prev) => ({ ...prev, ...draft }));
      setShowCustomize(false);
      setShowShare(true);
      return;
    }

    const saved = await createShareableLetter(draft);
    setLetter(saved);
    const url = new URL(window.location.href);
    url.searchParams.set('letter', saved.id!);
    window.history.replaceState({}, '', url.toString());
    setStep(0);
    setIsPlaying(true);
    setShowCustomize(false);
    setShowShare(true);
  };

  const handleQuickShare = async () => {
    setShareError(null);
    if (letter.id) {
      setShowShare(true);
      return;
    }
    setCreatingQuickLink(true);
    try {
      const saved = await createShareableLetter({
        recipientName: letter.recipientName,
        senderName: letter.senderName,
        title: letter.title,
        openingLine: letter.openingLine,
        letterBody: letter.letterBody,
        promises: letter.promises,
        forgivenessQuestion: letter.forgivenessQuestion,
        theme: letter.theme,
      });
      setLetter(saved);
      const url = new URL(window.location.href);
      url.searchParams.set('letter', saved.id!);
      window.history.replaceState({}, '', url.toString());
      setShowShare(true);
    } catch (err) {
      setShareError(
        err instanceof Error
          ? err.message
          : 'Could not create your link right now. Please try again.'
      );
    } finally {
      setCreatingQuickLink(false);
    }
  };

  const canUpdateInPlace = Boolean(
    letter.id && currentUser && letter.ownerId === currentUser.uid
  );

  const isOwnedOrCreatorView = !new URLSearchParams(window.location.search).has('letter') || canUpdateInPlace;

  const handleGoogleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      // Popup closed or blocked
    }
  };

  return (
    <div
      className={`relative flex min-h-screen flex-col items-center justify-center px-0 py-0 text-[#f3e8ff] sm:px-6 sm:py-8 ${styles.ambientBg}`}
    >
      <ConfettiHearts active={showConfetti} burstKey={confettiKey} />

      {/* Main layout: balanced 3-zone presentation on desktop, full story card on mobile */}
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-center gap-8 lg:grid lg:grid-cols-[1fr_minmax(380px,430px)_1fr] lg:items-center">
        {/* Desktop Left Rail: Quiet editorial context & chapter navigation */}
        <aside className="hidden lg:flex lg:flex-col lg:items-start lg:gap-6 lg:pr-6">
          <div>
            <p className="text-xs font-medium text-[#d8b4fe]/80">
              For {letter.recipientName} · {CHAPTERS.length} chapters
            </p>
            <h1 className="font-display mt-2 text-3xl font-semibold leading-tight text-white">
              A little letter, straight from the heart
            </h1>
            <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-[#e9d5ff]/75">
              Tap through each card slowly, or pause anytime to read at your own pace.
            </p>
          </div>

          <nav className="flex w-full max-w-xs flex-col border-t border-white/15 pt-4" aria-label="Letter chapters">
            {CHAPTERS.map((chap) => {
              const active = step === chap.id;
              return (
                <button
                  key={chap.id}
                  type="button"
                  onClick={() => goToStep(chap.id)}
                  className={`flex min-h-[44px] items-center justify-between border-b border-white/10 py-2 text-left text-sm transition-colors ${
                    active ? 'font-semibold text-white' : 'text-[#e9d5ff]/65 hover:text-white'
                  }`}
                >
                  <span>
                    0{chap.id + 1}. {chap.label}
                  </span>
                  {active && <Heart className="h-3.5 w-3.5 fill-[#d8b4fe] text-[#d8b4fe]" aria-hidden="true" />}
                </button>
              );
            })}
          </nav>

          {letter.responseChoice !== 'pending' && (
            <div className="max-w-xs rounded-2xl border border-white/15 bg-white/10 px-4 py-3 text-xs text-[#f3e8ff]">
              <p className="font-semibold text-white">
                Reply: {RESPONSE_SUMMARY[letter.responseChoice]}
              </p>
              {letter.responseNote && (
                <p className="mt-1 text-[#e9d5ff]/85">“{letter.responseNote}”</p>
              )}
            </div>
          )}
        </aside>

        {/* Center Phone-Style Story Card (matches screenshot aesthetic closely) */}
        <main
          className={`relative flex min-h-screen w-full flex-col justify-between overflow-hidden sm:min-h-[720px] sm:max-w-[430px] sm:rounded-[40px] sm:border sm:border-white/15 sm:shadow-[0_28px_90px_rgba(0,0,0,0.52)] ${styles.cardBg}`}
        >
          <FloatingCharms accentTone={letter.theme} />

          {/* Top Bar inside Card */}
          <div className="relative z-10 px-5 pt-4 sm:px-6 sm:pt-5">
            {/* Story progress segments */}
            <div className="flex gap-1.5" role="tablist" aria-label="Story progress">
              {CHAPTERS.map((chap) => (
                <button
                  key={chap.id}
                  type="button"
                  role="tab"
                  aria-selected={step === chap.id}
                  aria-label={`Go to ${chap.label}`}
                  onClick={() => goToStep(chap.id)}
                  className="h-1.5 flex-1 overflow-hidden rounded-full bg-black/10 transition-colors"
                >
                  <span
                    className={`block h-full rounded-full transition-all duration-300 ${
                      chap.id <= step ? styles.accent : 'bg-transparent'
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Compact single-line controls */}
            <div className="mt-2.5 flex items-center justify-between">
              <span className={`text-xs font-medium ${styles.inkMuted}`}>
                {step + 1} / {CHAPTERS.length} · {CHAPTERS[step].label}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setSoundEnabled((v) => !v)}
                  aria-label={soundEnabled ? 'Mute gentle chimes' : 'Enable gentle chimes'}
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${styles.inkMuted} transition-colors hover:bg-black/5`}
                >
                  {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
                </button>

                <button
                  type="button"
                  onClick={() => void handleQuickShare()}
                  disabled={creatingQuickLink}
                  aria-label="Share apology link"
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${styles.inkMuted} transition-colors hover:bg-black/5 disabled:opacity-50 lg:hidden`}
                >
                  <Link2 className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowCustomize(true)}
                  aria-label="Personalize letter"
                  className={`flex h-10 w-10 items-center justify-center rounded-full ${styles.inkMuted} transition-colors hover:bg-black/5 lg:hidden`}
                >
                  <Pencil className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Center Story Content */}
          <div className="relative z-10 flex flex-1 flex-col justify-center px-6 py-4 sm:px-7">
            {loadingLetter ? (
              <div className={`text-center text-sm ${styles.inkMuted}`}>Opening your letter...</div>
            ) : connectionError ? (
              <div className="text-center">
                <TeddyIllustration variant="sorry" alt="Teddy bear holding sorry sign" sizeClass="h-44 w-44" />
                <h2 className={`font-display mt-4 text-2xl font-semibold ${styles.ink}`}>
                  Connection hiccup
                </h2>
                <p className={`mt-2 text-sm ${styles.inkMuted}`}>
                  {connectionError}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => void loadLetterFromUrl()}
                    className={`min-h-[44px] rounded-full px-6 py-2.5 text-sm font-medium text-white ${styles.accent}`}
                  >
                    Try again
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setConnectionError(null);
                      setLetter(DEFAULT_LETTER);
                      window.history.replaceState({}, '', window.location.pathname);
                    }}
                    className={`min-h-[44px] rounded-full border ${styles.hairline} bg-white/70 px-5 py-2.5 text-sm font-medium ${styles.ink}`}
                  >
                    Open default letter
                  </button>
                </div>
              </div>
            ) : notFound ? (
              <div className="text-center">
                <TeddyIllustration variant="sorry" alt="Teddy bear holding sorry sign" sizeClass="h-44 w-44" />
                <h2 className={`font-display mt-4 text-2xl font-semibold ${styles.ink}`}>
                  We could not find this letter
                </h2>
                <p className={`mt-2 text-sm ${styles.inkMuted}`}>
                  The link may have a typo. You can view the sample letter or create a new one anytime.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setNotFound(false);
                    setLetter(DEFAULT_LETTER);
                    window.history.replaceState({}, '', window.location.pathname);
                  }}
                  className={`mt-5 min-h-[44px] rounded-full px-6 py-2.5 text-sm font-medium text-white ${styles.accent}`}
                >
                  Open default letter
                </button>
              </div>
            ) : step === 0 ? (
              /* Chapter 1: Matches user's screenshot closely */
              <div className="animate-card-enter flex flex-col items-center text-center">
                <TeddyIllustration
                  variant="sorry"
                  alt="Cute brown plush teddy bear holding an I'm sorry sign"
                  sizeClass="h-52 w-52 sm:h-56 sm:w-56"
                />

                <h2
                  className={`font-display mt-4 text-[1.75rem] font-semibold leading-[1.18] sm:text-[1.9rem] ${styles.ink}`}
                  style={{ textWrap: 'balance' }}
                >
                  {letter.title}
                </h2>

                <div
                  className={`mt-3.5 min-h-[56px] max-w-[300px] text-[15px] italic leading-relaxed ${styles.inkMuted}`}
                  onClick={() => setTypedOpening(letter.openingLine)}
                >
                  <span>{typedOpening}</span>
                  {typedOpening.length < letter.openingLine.length && (
                    <span
                      className={`animate-cursor-blink ml-0.5 inline-block h-4 w-[2px] align-middle ${styles.accent}`}
                      aria-hidden="true"
                    />
                  )}
                </div>
              </div>
            ) : step === 1 ? (
              /* Chapter 2: Heartfelt Apology Letter */
              <div className="animate-card-enter flex flex-col items-center text-center">
                <TeddyIllustration
                  variant="bouquet"
                  alt="Cute brown plush teddy bear holding pink roses and lavender"
                  sizeClass="h-40 w-40 sm:h-44 sm:w-44"
                />

                <h2 className={`font-display mt-2 text-2xl font-semibold ${styles.ink}`}>
                  From my heart
                </h2>

                <div
                  className={`mt-3 max-h-[250px] w-full overflow-y-auto px-1 text-left text-[15px] leading-relaxed ${styles.ink}`}
                  onClick={() => setTypedBody(letter.letterBody)}
                >
                  <p className="whitespace-pre-line">
                    {typedBody}
                    {typedBody.length < letter.letterBody.length && (
                      <span
                        className={`animate-cursor-blink ml-0.5 inline-block h-4 w-[2px] align-middle ${styles.accent}`}
                        aria-hidden="true"
                      />
                    )}
                  </p>
                </div>

                {typedBody.length < letter.letterBody.length && (
                  <button
                    type="button"
                    onClick={() => setTypedBody(letter.letterBody)}
                    className={`mt-2 min-h-[36px] text-xs font-medium underline underline-offset-4 ${styles.inkMuted}`}
                  >
                    Show full note
                  </button>
                )}

                <p className={`mt-3 self-end text-sm italic ${styles.inkMuted}`}>
                  — {letter.senderName}
                </p>
              </div>
            ) : step === 2 ? (
              /* Chapter 3: Promises */
              <div className="animate-card-enter flex flex-col items-center text-center">
                <TeddyIllustration
                  variant="heart"
                  alt="Cute brown plush teddy bear hugging a pastel pink heart"
                  sizeClass="h-36 w-36 sm:h-40 sm:w-40"
                />

                <h2 className={`font-display mt-2 text-2xl font-semibold ${styles.ink}`}>
                  What I promise you
                </h2>

                <ul className="mt-4 w-full space-y-2.5 text-left">
                  {letter.promises.map((promise, idx) => (
                    <li
                      key={idx}
                      className={`flex items-start gap-3 border-b ${styles.hairline} pb-2.5 text-sm leading-snug last:border-b-0 ${styles.ink}`}
                    >
                      <span className={`font-display mt-0.5 shrink-0 text-xs font-semibold ${styles.inkMuted} tabular-nums`}>
                        0{idx + 1}.
                      </span>
                      <span>{promise}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              /* Chapter 4: Interactive Playful Forgiveness Question */
              <ForgivenessSection
                question={letter.forgivenessQuestion}
                recipientName={letter.recipientName}
                senderName={letter.senderName}
                theme={letter.theme}
                savedChoice={letter.responseChoice}
                savedNote={letter.responseNote}
                isPersisted={Boolean(letter.id)}
                onSelectForgive={handleSelectForgive}
                onSelectOther={handleSelectOther}
                onReplayCelebration={triggerCelebration}
                soundEnabled={soundEnabled}
              />
            )}
          </div>

          {/* Bottom Controls inside Card (homage to centered Pause button in screenshot) */}
          <div className="relative z-10 px-6 pb-6 pt-2 sm:pb-7">
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => goToStep(step - 1)}
                aria-label="Previous chapter"
                className={`flex h-11 w-11 items-center justify-center rounded-full border ${styles.hairline} bg-white/55 ${styles.ink} transition-colors hover:bg-white/85 disabled:opacity-30`}
              >
                <ChevronLeft className="h-5 w-5" />
              </button>

              {step < 2 ? (
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  aria-label={isPlaying ? 'Pause typing animation' : 'Resume typing animation'}
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-black/40 text-white shadow-sm backdrop-blur-sm transition-transform hover:bg-black/55 active:scale-95"
                >
                  {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleQuickShare()}
                  disabled={creatingQuickLink}
                  className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full border ${styles.hairline} bg-white/75 px-4 py-2 text-xs font-medium ${styles.ink} transition-colors hover:bg-white lg:hidden`}
                >
                  <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{creatingQuickLink ? 'Creating...' : 'Share link'}</span>
                </button>
              )}

              <button
                type="button"
                disabled={step === CHAPTERS.length - 1}
                onClick={() => goToStep(step + 1)}
                aria-label="Next chapter"
                className={`inline-flex h-11 min-w-[44px] items-center justify-center gap-1 rounded-full px-4 text-sm font-medium text-white shadow-sm transition-all active:scale-95 disabled:opacity-30 ${styles.accent} ${styles.accentHover}`}
              >
                {step < CHAPTERS.length - 1 && (
                  <span className="hidden sm:inline">{step === 2 ? 'Ask her' : 'Next'}</span>
                )}
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </div>
        </main>

        {/* Desktop Right Rail: Free Customize & Share Link controls */}
        <aside className="hidden lg:flex lg:flex-col lg:items-start lg:gap-4 lg:pl-6">
          <div className="w-full max-w-xs space-y-3">
            <h2 className="font-display text-xl font-semibold text-white">
              Send this link to her
            </h2>
            <p className="text-sm leading-relaxed text-[#e9d5ff]/75">
              Customize her name, your message, and promises — then share one link anyone can open without signing in.
            </p>

            <button
              type="button"
              onClick={() => void handleQuickShare()}
              disabled={creatingQuickLink}
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#f3e8ff] px-5 py-3 text-sm font-semibold text-[#2d0f42] shadow-lg transition-transform hover:bg-white active:scale-[0.98] disabled:opacity-65"
            >
              <Link2 className="h-4 w-4" aria-hidden="true" />
              {creatingQuickLink ? 'Creating link...' : letter.id ? 'Copy & share link' : 'Get shareable link'}
            </button>

            <button
              type="button"
              onClick={() => setShowCustomize(true)}
              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/12"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Personalize letter
            </button>

            {shareError && (
              <p className="rounded-xl border border-amber-300/30 bg-amber-500/15 px-3.5 py-2 text-xs leading-relaxed text-amber-100" role="alert">
                {shareError}
              </p>
            )}
          </div>

          {isOwnedOrCreatorView && (
            <div className="mt-2 w-full max-w-xs border-t border-white/12 pt-4">
              {currentUser ? (
                <div className="flex items-center justify-between gap-2 text-xs text-[#e9d5ff]/75">
                  <span className="truncate">Signed in as {currentUser.displayName || 'you'}</span>
                  <button
                    type="button"
                    onClick={() => void signOut(auth)}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[#f3e8ff] hover:bg-white/10"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleGoogleSignIn()}
                  className="text-xs font-medium text-[#d8b4fe] underline underline-offset-4 hover:text-white"
                >
                  Optional: Sign in to edit saved links later
                </button>
              )}
            </div>
          )}
        </aside>
      </div>

      {shareError && (
        <div
          className="fixed bottom-20 left-4 right-4 z-40 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-center text-xs text-amber-900 shadow-lg lg:hidden"
          role="alert"
        >
          <p>{shareError}</p>
          <button
            type="button"
            onClick={() => setShareError(null)}
            className="mt-1 font-semibold underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {showCustomize && (
        <CustomizeModal
          initialLetter={letter}
          canUpdateInPlace={canUpdateInPlace}
          onSave={handleSaveCustomLetter}
          onClose={() => setShowCustomize(false)}
        />
      )}

      {showShare && letter.id && (
        <ShareSheet
          letterId={letter.id}
          recipientName={letter.recipientName}
          onClose={() => setShowShare(false)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ApologyApp />
    </ErrorBoundary>
  );
}
