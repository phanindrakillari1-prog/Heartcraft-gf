import React, { useState } from 'react';
import { Check, Copy, Link2, MessageCircle, X } from 'lucide-react';
import { buildShareUrl } from '../lib/letterService';

interface ShareSheetProps {
  letterId: string;
  recipientName: string;
  onClose: () => void;
}

export const ShareSheet: React.FC<ShareSheetProps> = ({
  letterId,
  recipientName,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const shareUrl = buildShareUrl(letterId);
  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `Hey ${recipientName}, I made something special for you… please open this: ${shareUrl}`
  )}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      const input = document.getElementById('share-link-input') as HTMLInputElement | null;
      input?.select();
      document.execCommand?.('copy');
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `A letter for ${recipientName}`,
          text: `I made something heartfelt for you, ${recipientName}.`,
          url: shareUrl,
        });
      } catch {
        // User cancelled share sheet
      }
    } else {
      await handleCopy();
    }
  };

  const isPreviewHost =
    typeof window !== 'undefined' &&
    /^(ais-dev-|ais-pre-)/.test(window.location.hostname);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-sheet-title"
    >
      <div className="w-full max-w-md rounded-t-3xl border border-[#e3cffc] bg-[#f8f2ff] p-6 text-[#3f1857] shadow-2xl sm:rounded-3xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="share-sheet-title" className="font-display text-2xl font-semibold">
              Your link is ready
            </h2>
            <p className="mt-1 text-sm text-[#6c4484]">
              Anyone with this link can open it on any phone — no login needed.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share dialog"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#6c4484] transition-colors hover:bg-[#ead8ff]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isPreviewHost && (
          <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs leading-relaxed text-amber-900">
            You are viewing a private preview link, which can show a security-cookie prompt on iPhone and Safari. Publish this app first and copy the link from the live URL so anyone can open it right away.
          </p>
        )}

        <div className="mt-5 flex items-center gap-2 rounded-2xl border border-[#d8bbf7] bg-white p-1.5 pl-3.5">
          <Link2 className="h-4 w-4 shrink-0 text-[#6f3396]" aria-hidden="true" />
          <input
            id="share-link-input"
            type="text"
            readOnly
            value={shareUrl}
            onFocus={(e) => e.currentTarget.select()}
            className="min-w-0 flex-1 bg-transparent text-xs text-[#3f1857] focus:outline-none sm:text-sm"
          />
          <button
            type="button"
            onClick={() => void handleCopy()}
            className="inline-flex min-h-[40px] shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#6f3396] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#5c2780] whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Copied
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copy
              </>
            )}
          </button>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#d8bbf7] bg-white px-4 py-2.5 text-sm font-medium text-[#3f1857] transition-colors hover:bg-[#f2e6ff] whitespace-nowrap"
          >
            <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            Send on WhatsApp
          </a>

          <button
            type="button"
            onClick={() => void handleNativeShare()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#6f3396] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#5c2780] whitespace-nowrap"
          >
            Share link
          </button>
        </div>
      </div>
    </div>
  );
};
