import { ArrowUpRight } from 'lucide-react';
import { UI_COPY, type Language } from '../data/i18n';

interface RoadmapSectionProps {
  lang: Language;
}

export function RoadmapSection({ lang }: RoadmapSectionProps) {
  const t = UI_COPY[lang].roadmap;

  return (
    <section
      id="roadmap"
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

      {/* 2x2 Editorial Numbered Roadmap Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {t.items.map((item) => (
          <article
            key={item.index}
            className="p-6 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732]"
          >
            <div className="flex items-center gap-2 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                {item.index}
              </span>
              <span aria-hidden="true">·</span>
              <span>{item.status}</span>
            </div>
            <h3 className="mt-2.5 font-display text-lg font-semibold text-slate-900 dark:text-white">
              {item.title}
            </h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {item.desc}
            </p>
          </article>
        ))}
      </div>

      {/* Connected Ecosystem Strip */}
      <div id="ecosystem" className="mt-12 pt-10 border-t border-slate-200/80 dark:border-[#232732]">
        <div className="max-w-2xl mb-6">
          <h3 className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            {t.ecosystemTitle}
          </h3>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300">
            {t.ecosystemSubtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {t.ecosystemLinks.map((link) => (
            <a
              key={link.domain}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group p-4 rounded-xl bg-white dark:bg-[#13161C] border border-slate-200 dark:border-[#232732] hover:border-blue-600 dark:hover:border-blue-500 transition-colors duration-150 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="font-mono text-sm font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate">
                  {link.domain}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                  {link.desc}
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 shrink-0 transition-colors" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
