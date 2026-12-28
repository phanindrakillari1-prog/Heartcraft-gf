import React, { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import { THEME_STYLES } from '../data/defaultLetter';
import {
  type ApologyLetter,
  LETTER_LIMITS,
  type LetterTheme,
} from '../types';

interface CustomizeModalProps {
  initialLetter: ApologyLetter;
  canUpdateInPlace: boolean;
  onSave: (
    draft: Omit<
      ApologyLetter,
      'id' | 'ownerId' | 'createdAt' | 'updatedAt' | 'respondedAt' | 'responseChoice' | 'responseNote'
    >,
    mode: 'create' | 'update'
  ) => Promise<void>;
  onClose: () => void;
}

export const CustomizeModal: React.FC<CustomizeModalProps> = ({
  initialLetter,
  canUpdateInPlace,
  onSave,
  onClose,
}) => {
  const [recipientName, setRecipientName] = useState(initialLetter.recipientName);
  const [senderName, setSenderName] = useState(initialLetter.senderName);
  const [title, setTitle] = useState(initialLetter.title);
  const [openingLine, setOpeningLine] = useState(initialLetter.openingLine);
  const [letterBody, setLetterBody] = useState(initialLetter.letterBody);
  const [promises, setPromises] = useState<string[]>(
    initialLetter.promises.length > 0
      ? initialLetter.promises
      : ['I will listen with patience and love, always.']
  );
  const [forgivenessQuestion, setForgivenessQuestion] = useState(
    initialLetter.forgivenessQuestion
  );
  const [theme, setTheme] = useState<LetterTheme>(initialLetter.theme);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePromiseChange = (idx: number, val: string) => {
    setPromises((prev) => prev.map((item, i) => (i === idx ? val : item)));
  };

  const handleAddPromise = () => {
    if (promises.length >= LETTER_LIMITS.promisesMaxCount) return;
    setPromises((prev) => [...prev, '']);
  };

  const handleRemovePromise = (idx: number) => {
    if (promises.length <= 1) return;
    setPromises((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent, mode: 'create' | 'update') => {
    e.preventDefault();
    setError(null);
    if (!recipientName.trim() || !title.trim() || !letterBody.trim()) {
      setError('Please fill in her name, headline, and your apology message.');
      return;
    }
    setSaving(true);
    try {
      await onSave(
        {
          recipientName,
          senderName,
          title,
          openingLine,
          letterBody,
          promises,
          forgivenessQuestion,
          theme,
        },
        mode
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your letter. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customize-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-xl flex-col rounded-t-3xl border border-[#e3cffc] bg-[#faf6ff] text-[#3f1857] shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5d4fa] px-6 py-4">
          <div>
            <h2 id="customize-title" className="font-display text-xl font-semibold">
              Personalize your letter
            </h2>
            <p className="text-xs text-[#6c4484]">
              Save to create a permanent link anyone can open.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#6c4484] transition-colors hover:bg-[#ead8ff]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable form body */}
        <form
          onSubmit={(e) => void handleSubmit(e, canUpdateInPlace ? 'update' : 'create')}
          className="flex-1 space-y-4 overflow-y-auto px-6 py-5"
        >
          {/* Theme selector */}
          <div>
            <span className="block text-xs font-semibold text-[#5b2b74]">Card theme</span>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {(Object.keys(THEME_STYLES) as LetterTheme[]).map((key) => {
                const t = THEME_STYLES[key];
                const active = theme === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTheme(key)}
                    className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl border px-2 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'border-[#6f3396] bg-[#efe1ff] text-[#3f1857]'
                        : 'border-[#e3cffc] bg-white text-[#6c4484] hover:bg-[#f5ecff]'
                    }`}
                  >
                    <span className={`h-3.5 w-3.5 rounded-full border border-black/10 ${t.swatch}`} />
                    <span>{t.label.split(' ')[1]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="recipient-name" className="block text-xs font-semibold text-[#5b2b74]">
                Her name / nickname
              </label>
              <input
                id="recipient-name"
                type="text"
                maxLength={LETTER_LIMITS.recipientNameMax}
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#d8bbf7] bg-white px-3.5 text-sm text-[#3f1857] focus:border-[#6f3396] focus:outline-none focus:ring-2 focus:ring-[#c084fc]/35"
              />
            </div>

            <div>
              <label htmlFor="sender-name" className="block text-xs font-semibold text-[#5b2b74]">
                From (your name)
              </label>
              <input
                id="sender-name"
                type="text"
                maxLength={LETTER_LIMITS.senderNameMax}
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#d8bbf7] bg-white px-3.5 text-sm text-[#3f1857] focus:border-[#6f3396] focus:outline-none focus:ring-2 focus:ring-[#c084fc]/35"
              />
            </div>
          </div>

          <div>
            <label htmlFor="letter-title" className="block text-xs font-semibold text-[#5b2b74]">
              Opening headline
            </label>
            <input
              id="letter-title"
              type="text"
              maxLength={LETTER_LIMITS.titleMax}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#d8bbf7] bg-white px-3.5 text-sm text-[#3f1857] focus:border-[#6f3396] focus:outline-none focus:ring-2 focus:ring-[#c084fc]/35"
            />
          </div>

          <div>
            <label htmlFor="opening-line" className="block text-xs font-semibold text-[#5b2b74]">
              First typewriter message
            </label>
            <textarea
              id="opening-line"
              rows={2}
              maxLength={LETTER_LIMITS.openingLineMax}
              value={openingLine}
              onChange={(e) => setOpeningLine(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#d8bbf7] bg-white px-3.5 py-2.5 text-sm text-[#3f1857] focus:border-[#6f3396] focus:outline-none focus:ring-2 focus:ring-[#c084fc]/35"
            />
          </div>

          <div>
            <label htmlFor="letter-body" className="block text-xs font-semibold text-[#5b2b74]">
              Your heartfelt apology
            </label>
            <textarea
              id="letter-body"
              rows={4}
              maxLength={LETTER_LIMITS.letterBodyMax}
              value={letterBody}
              onChange={(e) => setLetterBody(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#d8bbf7] bg-white px-3.5 py-2.5 text-sm leading-relaxed text-[#3f1857] focus:border-[#6f3396] focus:outline-none focus:ring-2 focus:ring-[#c084fc]/35"
            />
          </div>

          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5b2b74]">My promises</span>
              {promises.length < LETTER_LIMITS.promisesMaxCount && (
                <button
                  type="button"
                  onClick={handleAddPromise}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2 text-xs font-medium text-[#6f3396] hover:bg-[#efe1ff]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Add promise
                </button>
              )}
            </div>
            <div className="mt-2 space-y-2">
              {promises.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    type="text"
                    maxLength={LETTER_LIMITS.promiseMaxLength}
                    value={item}
                    onChange={(e) => handlePromiseChange(idx, e.target.value)}
                    placeholder={`Promise ${idx + 1}`}
                    className="min-h-[42px] flex-1 rounded-xl border border-[#d8bbf7] bg-white px-3 text-sm text-[#3f1857] focus:border-[#6f3396] focus:outline-none focus:ring-2 focus:ring-[#c084fc]/35"
                  />
                  {promises.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemovePromise(idx)}
                      aria-label={`Remove promise ${idx + 1}`}
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#84599c] hover:bg-[#f2e6ff] hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="forgiveness-q" className="block text-xs font-semibold text-[#5b2b74]">
              Forgiveness question
            </label>
            <input
              id="forgiveness-q"
              type="text"
              maxLength={LETTER_LIMITS.forgivenessQuestionMax}
              value={forgivenessQuestion}
              onChange={(e) => setForgivenessQuestion(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#d8bbf7] bg-white px-3.5 text-sm text-[#3f1857] focus:border-[#6f3396] focus:outline-none focus:ring-2 focus:ring-[#c084fc]/35"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-700" role="alert">
              {error}
            </p>
          )}

          {/* Footer actions */}
          <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
            {canUpdateInPlace && (
              <button
                type="button"
                disabled={saving}
                onClick={(e) => void handleSubmit(e, 'create')}
                className="min-h-[46px] rounded-xl border border-[#d8bbf7] bg-white px-4 py-2.5 text-sm font-medium text-[#5b2b74] transition-colors hover:bg-[#f2e6ff] disabled:opacity-60"
              >
                Save as new link
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="min-h-[46px] rounded-xl bg-[#6f3396] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#5c2780] disabled:opacity-60"
            >
              {saving
                ? 'Saving link...'
                : canUpdateInPlace
                ? 'Update saved link'
                : 'Create shareable link'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
