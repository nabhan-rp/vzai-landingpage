import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, Mail, RotateCcw } from 'lucide-react';
import { UI_COPY, type Language } from '../data/i18n';

interface WaitlistSectionProps {
  lang: Language;
}

interface WaitlistRecord {
  email: string;
  track: string;
  refId: string;
  savedAt: string;
}

const STORAGE_KEY = 'vz_ai_waitlist';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createRefId(): string {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `VZAI-${random}`;
}

export function WaitlistSection({ lang }: WaitlistSectionProps) {
  const t = UI_COPY[lang].waitlist;
  const [email, setEmail] = useState('');
  const [track, setTrack] = useState<string>(t.tracks[0].id);
  const [error, setError] = useState<string | null>(null);
  const [savedRecord, setSavedRecord] = useState<WaitlistRecord | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw) as WaitlistRecord;
      }
    } catch {
      // Ignore storage errors
    }
    return null;
  });
  const [copiedReceipt, setCopiedReceipt] = useState(false);

  useEffect(() => {
    setError(null);
  }, [lang]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim();
    if (!EMAIL_REGEX.test(cleaned)) {
      setError(t.invalidEmailError);
      return;
    }

    setError(null);
    const record: WaitlistRecord = {
      email: cleaned,
      track,
      refId: createRefId(),
      savedAt: new Date().toISOString().slice(0, 10),
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Ignore storage errors
    }
    setSavedRecord(record);
  };

  const handleReset = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    if (savedRecord) {
      setEmail(savedRecord.email);
      setTrack(savedRecord.track);
    }
    setSavedRecord(null);
    setError(null);
  };

  const handleCopyReceipt = async () => {
    if (!savedRecord) return;
    const trackLabel =
      t.tracks.find((item) => item.id === savedRecord.track)?.label ?? savedRecord.track;
    const summary = `ai.vz.gay / chat.ai.vz.gay Waitlist\nRef: ${savedRecord.refId}\nEmail: ${savedRecord.email}\nFocus: ${trackLabel}\nDate: ${savedRecord.savedAt}`;
    try {
      await navigator.clipboard.writeText(summary);
      setCopiedReceipt(true);
      window.setTimeout(() => setCopiedReceipt(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const mailtoHref = savedRecord
    ? `mailto:support@vz.gay?subject=${encodeURIComponent(
        `[VZ AI Waitlist] ${savedRecord.refId}`,
      )}&body=${encodeURIComponent(
        `Halo tim vz.gay,\n\nMohon catat email berikut untuk akses awal chat.ai.vz.gay:\nEmail: ${savedRecord.email}\nFokus: ${savedRecord.track}\nReferensi Lokal: ${savedRecord.refId}`,
      )}`
    : 'mailto:support@vz.gay';

  return (
    <section
      id="waitlist"
      className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-16"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
            {t.sectionTitle}
          </h2>
          <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {t.sectionSubtitle}
          </p>
        </div>

        <div className="lg:col-span-7">
          {savedRecord ? (
            <div className="p-6 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732] space-y-5">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {t.successTitle}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {t.successDesc}
                </p>
              </div>

              <div className="p-4 rounded-lg bg-slate-50 dark:bg-[#181C25] border border-slate-200/80 dark:border-[#252B38] space-y-2 text-xs font-mono tabular-nums">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">{t.receiptLabel}</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {savedRecord.refId}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">{t.emailLabel}</span>
                  <span className="text-slate-800 dark:text-slate-200">{savedRecord.email}</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">{t.trackLabel}</span>
                  <span className="text-slate-800 dark:text-slate-200">
                    {t.tracks.find((item) => item.id === savedRecord.track)?.label ??
                      savedRecord.track}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleCopyReceipt}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-[#1B202B] dark:hover:bg-[#242B3A] rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                >
                  {copiedReceipt ? (
                    <>
                      <Check className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      <span>{t.copiedReceipt}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>{t.copyReceipt}</span>
                    </>
                  )}
                </button>

                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap"
                >
                  <Mail className="w-4 h-4" />
                  <span>{t.sendMailto}</span>
                </a>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.resetWaitlist}</span>
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="p-6 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732] space-y-5"
            >
              <div>
                <label
                  htmlFor="waitlist-email"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2"
                >
                  {t.emailLabel}
                </label>
                <input
                  id="waitlist-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder={t.emailPlaceholder}
                  aria-invalid={error ? 'true' : 'false'}
                  aria-describedby={error ? 'waitlist-email-error' : undefined}
                  className="w-full px-3.5 py-2.5 min-h-[44px] rounded-lg bg-[#FAFAFA] dark:bg-[#0B0D11] border border-slate-300 dark:border-[#2A303E] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500"
                />
                {error && (
                  <p
                    id="waitlist-email-error"
                    role="alert"
                    className="mt-2 text-xs font-medium text-red-600 dark:text-red-400"
                  >
                    {error}
                  </p>
                )}
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-2">
                  {t.trackLabel}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {t.tracks.map((item) => {
                    const selected = track === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setTrack(item.id)}
                        aria-pressed={selected}
                        className={`px-3 py-2.5 min-h-[44px] rounded-lg text-xs font-medium text-left border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-blue-50 dark:bg-blue-500/15 border-blue-600 dark:border-blue-500 text-blue-700 dark:text-blue-300 font-semibold'
                            : 'bg-[#FAFAFA] dark:bg-[#0B0D11] border-slate-200 dark:border-[#262B38] text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {t.privacyNote}{' '}
                  <a
                    href="https://vz.gay/legal/privacy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-slate-800 dark:hover:text-slate-200"
                  >
                    {t.privacyLinkLabel}
                  </a>
                  .
                </p>

                <button
                  type="submit"
                  className="px-5 py-2.5 min-h-[44px] text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {t.submitButton}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
