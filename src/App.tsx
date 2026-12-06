import { useCallback, useEffect, useRef, useState } from 'react';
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

  // Le thème jour/nuit est piloté par la barre officielle Alphabette (attribut data-ab-theme sur <html>).
  const [darkMode, setDarkMode] = useState<boolean>(
    () => typeof document !== 'undefined' && document.documentElement.dataset.abTheme === 'nuit',
  );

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

  // Suit le mode nuit de la barre officielle et applique la classe .dark attendue par les styles de l'appli
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDarkMode(root.dataset.abTheme === 'nuit');
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(root, { attributes: true, attributeFilter: ['data-ab-theme'] });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    try {
      localStorage.setItem('retroweb_active_site', activeSite);
    } catch {
      // ignore
    }
  }, [activeSite]);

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

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#d4d0c8] text-[#111111] dark:bg-slate-950 dark:text-slate-100">
      {/* 2. Barre rétro fixe 4 boutons (Win98/Netscape) + Barre d'adresse rétro */}
      <RetroBrowserChrome
        activeSite={activeSite}
        onSelectSite={(site) => setActiveSite(site)}
        navState={navState}
        onGoBack={handleGoBack}
        onGoHome={handleGoHome}
      />

      {/* 3. Contenu principal : tous les 4 modules restent montés pour préserver leur état */}
      <main ref={mainRef} className="w-full">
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
