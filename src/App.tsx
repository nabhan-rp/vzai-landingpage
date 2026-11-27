import { useEffect, useState } from 'react';
import { ChatPreviewSection } from './components/ChatPreviewSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { RoadmapSection } from './components/RoadmapSection';
import { StatusModal } from './components/StatusModal';
import { TopBar } from './components/TopBar';
import { WaitlistSection } from './components/WaitlistSection';
import { UI_COPY } from './data/i18n';
import { useLanguage } from './hooks/useLanguage';
import { useTheme } from './hooks/useTheme';

export default function App() {
  const { theme, setTheme } = useTheme();
  const { lang, setLang } = useLanguage();
  const [statusModalOpen, setStatusModalOpen] = useState(false);

  useEffect(() => {
    document.title = UI_COPY[lang].meta.title;
  }, [lang]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFA] text-slate-900 dark:bg-[#0B0D11] dark:text-slate-100">
      <TopBar
        lang={lang}
        onChangeLang={setLang}
        theme={theme}
        onChangeTheme={setTheme}
        onOpenStatusModal={() => setStatusModalOpen(true)}
      />

      <main className="flex-1">
        <HeroSection
          lang={lang}
          onChangeLang={setLang}
          theme={theme}
          onChangeTheme={setTheme}
          onOpenStatusModal={() => setStatusModalOpen(true)}
        />

        <ChatPreviewSection lang={lang} />

        <RoadmapSection lang={lang} />

        <WaitlistSection lang={lang} />
      </main>

      <Footer lang={lang} />

      <StatusModal
        open={statusModalOpen}
        lang={lang}
        onClose={() => setStatusModalOpen(false)}
      />
    </div>
  );
}
