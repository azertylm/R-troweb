import { useCallback, useEffect, useRef, useState } from 'react';
import { AlphabetteHeader } from './components/AlphabetteHeader';
import { RetroBrowserChrome } from './components/RetroBrowserChrome';
import { Caramail2000Module } from './components/modules/Caramail2000Module';
import { Google1998Module, RetroModuleHandle } from './components/modules/Google1998Module';
import { Lycos1999Module } from './components/modules/Lycos1999Module';
import { YouTube2005Module } from './components/modules/YouTube2005Module';
import { PHASE_2_ROADMAP, RETRO_MODULES } from './modules/registry';
import { RetroNavigationState, SiteId } from './types/retro';

export default function App() {
  const [activeSite, setActiveSite] = useState<SiteId>(() => {
    try {
      const saved = localStorage.getItem('retroweb_active_site') as SiteId | null;
      if (saved && RETRO_MODULES.some((m) => m.id === saved)) return saved;
    } catch {
      // ignore
    }
    return 'google';
  });

  const [bigMode, setBigMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('retroweb_big_mode') === 'true';
    } catch {
      return false;
    }
  });

  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('retroweb_dark_mode') === 'true';
    } catch {
      return false;
    }
  });

  const [isSpeaking, setIsSpeaking] = useState(false);

  const [navState, setNavState] = useState<RetroNavigationState>({
    url: 'http://www.google.com/intl/fr/',
    waybackUrl: 'https://web.archive.org/web/19981202230410/http://www.google.com/',
    canGoBack: false,
  });

  const mainRef = useRef<HTMLElement | null>(null);
  const googleRef = useRef<RetroModuleHandle | null>(null);
  const lycosRef = useRef<RetroModuleHandle | null>(null);
  const caramailRef = useRef<RetroModuleHandle | null>(null);
  const youtubeRef = useRef<RetroModuleHandle | null>(null);

  // Sync .dark on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('retroweb_dark_mode', String(darkMode));
    } catch {
      // ignore
    }
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('retroweb_big_mode', String(bigMode));
    } catch {
      // ignore
    }
  }, [bigMode]);

  useEffect(() => {
    try {
      localStorage.setItem('retroweb_active_site', activeSite);
    } catch {
      // ignore
    }
  }, [activeSite]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const getActiveRef = () => {
    if (activeSite === 'google') return googleRef.current;
    if (activeSite === 'lycos') return lycosRef.current;
    if (activeSite === 'caramail') return caramailRef.current;
    return youtubeRef.current;
  };

  const handleGoBack = () => {
    getActiveRef()?.goBack();
  };

  const handleGoHome = () => {
    getActiveRef()?.goHome();
  };

  const handleNavChange = useCallback((state: RetroNavigationState) => {
    setNavState(state);
  }, []);

  const handleReadAloud = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const text = mainRef.current?.innerText?.replace(/\s+/g, ' ').trim();
    if (!text) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text.slice(0, 1200));
    utterance.lang = 'fr-FR';
    utterance.rate = 0.98;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#d4d0c8] text-[#111111] dark:bg-slate-950 dark:text-slate-100">
      {/* 1. Double barre obligatoire Alphabette (tailles en px fixes, isolée du mode BIG) */}
      <AlphabetteHeader
        bigMode={bigMode}
        onToggleBigMode={() => setBigMode((b) => !b)}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
        onResetHome={handleGoHome}
        onReadAloud={handleReadAloud}
        isSpeaking={isSpeaking}
      />

      {/* 2. Barre rétro fixe 4 boutons (Win98/Netscape) + Barre d'adresse rétro */}
      <RetroBrowserChrome
        activeSite={activeSite}
        onSelectSite={(site) => setActiveSite(site)}
        navState={navState}
        onGoBack={handleGoBack}
        onGoHome={handleGoHome}
      />

      {/* 3. Contenu principal : tous les 4 modules restent montés pour préserver leur état */}
      <main ref={mainRef} className={`w-full ${bigMode ? 'retroweb-big-mode' : ''}`}>
        <div className={activeSite === 'google' ? 'block' : 'hidden'}>
          <Google1998Module
            ref={googleRef}
            isActive={activeSite === 'google'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'lycos' ? 'block' : 'hidden'}>
          <Lycos1999Module
            ref={lycosRef}
            isActive={activeSite === 'lycos'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'caramail' ? 'block' : 'hidden'}>
          <Caramail2000Module
            ref={caramailRef}
            isActive={activeSite === 'caramail'}
            onNavChange={handleNavChange}
          />
        </div>

        <div className={activeSite === 'youtube' ? 'block' : 'hidden'}>
          <YouTube2005Module
            ref={youtubeRef}
            isActive={activeSite === 'youtube'}
            onNavChange={handleNavChange}
          />
        </div>
      </main>

      {/* Pied de page discret Phase 2 */}
      <footer className="no-print border-t border-[#808080] bg-[#c0c0c0] px-[12px] py-[8px] text-center font-retro-sans text-[11px] text-[#222222] dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span>RétroWeb — Écosystème Alphabette • Phase 1 (1998-2006) • 100 % local sans tracking</span>
        <span className="mx-[6px]" aria-hidden="true">
          |
        </span>
        <span>
          Phase 2 prévue : {PHASE_2_ROADMAP.map((p) => p.name).join(' · ')}
        </span>
      </footer>
    </div>
  );
}
