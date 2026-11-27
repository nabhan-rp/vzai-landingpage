import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, X } from 'lucide-react';
import { UI_COPY, type Language } from '../data/i18n';

interface StatusModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
}

export function StatusModal({ open, lang, onClose }: StatusModalProps) {
  const [copied, setCopied] = useState(false);
  const t = UI_COPY[lang].statusModal;

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleCopySummary = async () => {
    const text = t.rows
      .map((row) => `${row.domain} [${row.state}] — ${row.detail}`)
      .join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#262C3A] shadow-2xl p-6 sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200 dark:border-[#232732]">
          <div>
            <h2
              id="status-modal-title"
              className="font-display text-xl font-bold text-slate-900 dark:text-white"
            >
              {t.title}
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              {t.subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 dark:border-[#252A36] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-5 divide-y divide-slate-100 dark:divide-[#1E232D]">
          {t.rows.map((row) => (
            <div key={row.domain} className="py-4 first:pt-1 last:pb-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
                  {row.domain}
                </span>
                <span className="text-xs font-medium text-blue-600 dark:text-blue-400">
                  {row.state}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {row.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-[#232732] flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-[#1B202B] dark:hover:bg-[#242B3A] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>{t.copiedSummary}</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>{t.copySummary}</span>
              </>
            )}
          </button>

          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href="https://support.vz.gay"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#2A303E] hover:bg-slate-50 dark:hover:bg-[#1B202B] rounded-lg transition-colors whitespace-nowrap"
            >
              <span>{t.openSupport}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
            <a
              href="https://vz.gay"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap"
            >
              <span>{t.openPortal}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
