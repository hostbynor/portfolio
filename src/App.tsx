import { useCallback, useEffect, useState } from 'react';
import { WorkspaceCanvas } from './components/WorkspaceCanvas';
import type { Lang } from './data/portfolioData';

const LANG_STORAGE_KEY = 'portfolio-lang';

function readInitialLang(): Lang {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'en' || saved === 'vi') return saved;
  } catch {
    // Ignore storage access errors inside sandboxed iframes
  }
  return 'en';
}

export default function App() {
  const [lang, setLang] = useState<Lang>(readInitialLang);

  const handleChangeLang = useCallback((nextLang: Lang) => {
    setLang(nextLang);
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // Ignore storage errors
    }
    document.documentElement.lang = nextLang;
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  return (
    <WorkspaceCanvas
      lang={lang}
      onChangeLang={handleChangeLang}
      initialMonitorOpen={false}
    />
  );
}
