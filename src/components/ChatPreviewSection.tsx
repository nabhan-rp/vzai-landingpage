import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { Check, Copy, RotateCcw, Send, Square } from 'lucide-react';
import {
  buildPreviewResponse,
  getInitialMessages,
  PREVIEW_PRESETS,
  type PreviewMode,
} from '../data/chatPreview';
import { UI_COPY, type Language } from '../data/i18n';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

interface ChatPreviewSectionProps {
  lang: Language;
}

function FormattedPreviewText({ text }: { text: string }) {
  const blocks = text.split('\n\n');

  return (
    <div className="space-y-2.5 text-sm leading-relaxed">
      {blocks.map((block, bIdx) => {
        if (block.startsWith('```') && block.endsWith('```')) {
          const lines = block.split('\n');
          const codeBody = lines.slice(1, -1).join('\n');
          return (
            <pre
              key={bIdx}
              className="p-3 rounded-lg bg-slate-900 dark:bg-[#080A0D] text-slate-100 font-mono text-xs overflow-x-auto border border-slate-800"
            >
              <code>{codeBody}</code>
            </pre>
          );
        }

        const lines = block.split('\n');
        return (
          <div key={bIdx} className="space-y-1">
            {lines.map((line, lIdx) => {
              const parts = line.split(/(\*\*.*?\*\*|`.*?`)/g);
              return (
                <p key={lIdx} className="whitespace-pre-wrap break-words">
                  {parts.map((part, pIdx) => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                      return (
                        <strong key={pIdx} className="font-semibold text-slate-900 dark:text-white">
                          {part.slice(2, -2)}
                        </strong>
                      );
                    }
                    if (part.startsWith('`') && part.endsWith('`')) {
                      return (
                        <code
                          key={pIdx}
                          className="px-1.5 py-0.5 rounded bg-slate-200/70 dark:bg-[#1F2430] font-mono text-xs text-slate-900 dark:text-slate-100"
                        >
                          {part.slice(1, -1)}
                        </code>
                      );
                    }
                    return <span key={pIdx}>{part}</span>;
                  })}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

export function ChatPreviewSection({ lang }: ChatPreviewSectionProps) {
  const t = UI_COPY[lang].preview;
  const [mode, setMode] = useState<PreviewMode>('general');
  const [messages, setMessages] = useState<ChatMessage[]>(() => getInitialMessages(lang));
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const streamTimerRef = useRef<number | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Reset initial welcome message when language changes and thread only has welcome message
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome-assistant') {
        return getInitialMessages(lang);
      }
      return prev;
    });
  }, [lang]);

  useEffect(() => {
    return () => {
      if (streamTimerRef.current !== null) {
        window.clearInterval(streamTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isStreaming]);

  const stopStreaming = () => {
    if (streamTimerRef.current !== null) {
      window.clearInterval(streamTimerRef.current);
      streamTimerRef.current = null;
    }
    setIsStreaming(false);
  };

  const runPrompt = (promptText: string, overrideMode?: PreviewMode) => {
    const trimmed = promptText.trim();
    if (!trimmed) return;

    stopStreaming();

    const activeMode = overrideMode ?? mode;
    if (overrideMode) {
      setMode(overrideMode);
    }

    const userMsgId = `u-${Date.now()}`;
    const assistantMsgId = `a-${Date.now() + 1}`;
    const fullReply = buildPreviewResponse(trimmed, activeMode, lang);
    const words = fullReply.split(/(\s+)/);

    setMessages((prev) => [
      ...prev,
      { id: userMsgId, role: 'user', text: trimmed },
      { id: assistantMsgId, role: 'assistant', text: '' },
    ]);
    setInput('');
    setIsStreaming(true);

    let cursor = 0;
    streamTimerRef.current = window.setInterval(() => {
      cursor += 3;
      const chunk = words.slice(0, cursor).join('');
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantMsgId ? { ...m, text: chunk } : m)),
      );

      if (cursor >= words.length) {
        stopStreaming();
      }
    }, 28);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runPrompt(input);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      runPrompt(input);
    }
  };

  const handleReset = () => {
    stopStreaming();
    setMessages(getInitialMessages(lang));
    setInput('');
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === id ? null : prev));
      }, 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section
      id="preview"
      className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-16 border-b border-slate-200/80 dark:border-[#232732]"
    >
      <div className="max-w-2xl mb-8">
        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white text-balance">
          {t.sectionTitle}
        </h2>
        <p className="mt-2.5 text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          {t.sectionSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column: Domain Split Summary + Mode Switcher + Quick Prompts */}
        <div className="lg:col-span-4 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            {/* Domain Split Card */}
            <div className="p-5 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732]">
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3">
                {t.architectureLabel}
              </div>
              <div className="space-y-3">
                {t.architectureSteps.map((step, index) => (
                  <div
                    key={step.domain}
                    className={`flex items-start justify-between gap-3 ${
                      index > 0
                        ? 'pt-3 border-t border-slate-100 dark:border-[#1E232D]'
                        : ''
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {step.domain}
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                        {step.role}
                      </div>
                    </div>
                    <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                      {step.state}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Preview Mode Segmented Control */}
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                {t.modeLabel}
              </div>
              <div
                role="group"
                aria-label={t.modeLabel}
                className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#161A23] border border-slate-200/80 dark:border-[#232732]"
              >
                {(['general', 'desk', 'developer'] as PreviewMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setMode(m)}
                    aria-pressed={mode === m}
                    className={`px-2 py-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap truncate cursor-pointer ${
                      mode === m
                        ? 'bg-white dark:bg-[#232937] text-slate-900 dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {t.modes[m]}
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Test Prompts */}
            <div>
              <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                {t.presetsLabel}
              </div>
              <div className="space-y-2">
                {PREVIEW_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => runPrompt(preset.prompt[lang], preset.mode)}
                    className="w-full text-left px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732] hover:border-blue-600 dark:hover:border-blue-500 transition-colors duration-150 cursor-pointer group"
                  >
                    <div className="text-xs font-medium text-slate-800 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                      {preset.label[lang]}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Interactive Chat Preview Window */}
        <div className="lg:col-span-8 flex flex-col rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732] overflow-hidden min-h-[460px]">
          {/* Preview Window Top Bar */}
          <div className="px-4 sm:px-5 py-3 border-b border-slate-200 dark:border-[#232732] bg-slate-50/70 dark:bg-[#161A23] flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0 text-xs">
              <span className="font-mono font-semibold text-slate-900 dark:text-white whitespace-nowrap">
                {t.windowHeaderDomain}
              </span>
              <span aria-hidden="true" className="text-slate-400">
                ·
              </span>
              <span className="text-slate-500 dark:text-slate-400 truncate">
                {t.windowHeaderNote}
              </span>
            </div>

            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-[#1D222E] border border-slate-200 dark:border-[#2A303E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t.resetChat}</span>
            </button>
          </div>

          {/* Messages Feed */}
          <div
            ref={scrollContainerRef}
            className="flex-1 p-4 sm:p-6 space-y-5 overflow-y-auto max-h-[420px]"
          >
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div className="flex items-center gap-2 mb-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium">
                      {isUser ? t.userLabel : t.assistantLabel}
                    </span>
                    {!isUser && msg.text.length > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <button
                          type="button"
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3 h-3" />
                              <span>{t.copiedReply}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>{t.copyReply}</span>
                            </>
                          )}
                        </button>
                      </>
                    )}
                  </div>

                  <div
                    className={`max-w-[92%] sm:max-w-[85%] px-4 py-3 rounded-xl ${
                      isUser
                        ? 'bg-blue-600 text-white dark:bg-blue-500'
                        : 'bg-slate-50 dark:bg-[#181C25] text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-[#262C3A]'
                    }`}
                  >
                    {isUser ? (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                        {msg.text}
                      </p>
                    ) : msg.text.length === 0 && isStreaming ? (
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {t.streamingLabel}
                      </span>
                    ) : (
                      <FormattedPreviewText text={msg.text} />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Interactive Prompt Composer */}
          <div className="p-3 sm:p-4 border-t border-slate-200 dark:border-[#232732] bg-slate-50/50 dark:bg-[#101319]">
            <form onSubmit={handleSubmit} className="flex items-end gap-2">
              <textarea
                rows={1}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t.inputPlaceholder}
                aria-label={t.inputPlaceholder}
                className="flex-1 min-w-0 resize-none px-3.5 py-2.5 min-h-[44px] max-h-28 rounded-lg bg-white dark:bg-[#151922] border border-slate-300 dark:border-[#2A303E] text-sm text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500"
              />

              {isStreaming ? (
                <button
                  type="button"
                  onClick={stopStreaming}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-200 hover:bg-slate-300 dark:bg-[#232937] dark:hover:bg-[#2D3547] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>{t.stopButton}</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={input.trim().length === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 min-h-[44px] text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 disabled:opacity-45 disabled:pointer-events-none rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{t.sendButton}</span>
                </button>
              )}
            </form>
            <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
              {t.previewDisclaimer}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
