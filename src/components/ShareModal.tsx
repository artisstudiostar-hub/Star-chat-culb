import React, { useState } from 'react';
import { Check, Copy, MessageCircle, Share2, X } from 'lucide-react';

interface ShareModalProps {
  sharePayload: { title: string; text: string } | null;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ sharePayload, onClose }) => {
  const [copied, setCopied] = useState(false);

  if (!sharePayload) return null;

  const fullText = `${sharePayload.title}\n\n${sharePayload.text}\n${window.location.href}`;
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(fullText)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: sharePayload.title,
          text: sharePayload.text,
          url: window.location.href,
        });
      } catch {
        // User cancelled native share
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Share status"
    >
      <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-3xl border border-slate-200 p-6 space-y-5">
        <div className="w-10 h-1.5 bg-slate-200 rounded-full mx-auto sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Share Status</p>
            <h3 className="text-lg font-bold text-slate-900 line-clamp-1">
              {sharePayload.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share sheet"
            className="w-9 h-9 rounded-full hover:bg-slate-100 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        <p className="text-sm text-slate-600 bg-slate-50 p-3.5 rounded-xl border border-slate-200 line-clamp-3">
          {sharePayload.text}
        </p>

        <div className="grid grid-cols-1 gap-2.5">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[46px] px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Share on WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-800 font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied to Clipboard' : 'Copy Link & Text'}</span>
          </button>

          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <button
              type="button"
              onClick={handleNativeShare}
              className="min-h-[46px] px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>More Apps</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
