import React from 'react';
import { RETRO_MODULES } from '../modules/registry';
import { RetroNavigationState, SiteId } from '../types/retro';

interface RetroBrowserChromeProps {
  activeSite: SiteId;
  onSelectSite: (site: SiteId) => void;
  navState: RetroNavigationState;
  onGoBack: () => void;
  onGoHome: () => void;
}

const RetroSiteIcon: React.FC<{ id: SiteId }> = ({ id }) => {
  if (id === 'google') {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
        <rect x="0" y="0" width="16" height="16" fill="#FFFFFF" stroke="#404040" strokeWidth="1" />
        <text x="3" y="13" fill="#1849C6" fontFamily="Times New Roman, serif" fontWeight="bold" fontSize="13">
          G
        </text>
        <rect x="11" y="11" width="3" height="3" fill="#D93025" />
      </svg>
    );
  }
  if (id === 'lycos') {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
        <rect x="0" y="0" width="16" height="16" fill="#FFCC00" stroke="#003399" strokeWidth="1.5" />
        {/* Mini pixel black labrador silhouette */}
        <rect x="3" y="5" width="7" height="5" fill="#111111" />
        <rect x="9" y="3" width="4" height="4" fill="#111111" />
        <rect x="12" y="4" width="2" height="2" fill="#111111" />
        <rect x="4" y="10" width="2" height="3" fill="#111111" />
        <rect x="8" y="10" width="2" height="3" fill="#111111" />
        <rect x="2" y="4" width="2" height="2" fill="#111111" />
      </svg>
    );
  }
  if (id === 'caramail') {
    return (
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
        <rect x="0" y="0" width="16" height="16" fill="#FF6600" stroke="#662200" strokeWidth="1" />
        <rect x="2" y="4" width="12" height="8" fill="#FFCC33" stroke="#000000" strokeWidth="1" />
        <polyline points="2,4 8,9 14,4" fill="none" stroke="#000000" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
      <rect x="0" y="0" width="16" height="16" fill="#FFFFFF" stroke="#666666" strokeWidth="1" />
      <rect x="1.5" y="3" width="13" height="10" rx="2.5" fill="#CC181E" />
      <polygon points="6.5,5.5 6.5,10.5 11,8" fill="#FFFFFF" />
    </svg>
  );
};

export const RetroBrowserChrome: React.FC<RetroBrowserChromeProps> = ({
  activeSite,
  onSelectSite,
  navState,
  onGoBack,
  onGoHome,
}) => {
  return (
    <div className="no-print sticky top-[100px] z-30 w-full border-b-2 border-[#404040] bg-[#c0c0c0] shadow-sm dark:border-slate-700 dark:bg-[#2b303a]">
      {/* 4-button Win98 / Netscape retro selector bar */}
      <nav
        aria-label="Sélecteur de sites rétro"
        className="mx-auto grid max-w-[1200px] grid-cols-4 gap-[3px] px-[4px] py-[4px] sm:gap-[6px] sm:px-[12px] sm:py-[5px]"
      >
        {RETRO_MODULES.map((mod) => {
          const isActive = activeSite === mod.id;
          return (
            <button
              key={mod.id}
              type="button"
              onClick={() => onSelectSite(mod.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`win98-btn flex min-h-[44px] flex-col items-center justify-center gap-[2px] px-[3px] py-[4px] text-[10.5px] leading-tight sm:flex-row sm:gap-[7px] sm:px-[10px] sm:text-[13px] ${
                isActive
                  ? 'win98-btn-active font-bold text-[#000080] ring-1 ring-[#000080] ring-inset'
                  : 'font-normal text-[#111111]'
              }`}
            >
              <RetroSiteIcon id={mod.id} />
              <span className="max-w-full truncate sm:hidden">{mod.shortLabel}</span>
              <span className="hidden truncate sm:inline">{mod.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Fine Retro Address Bar (Netscape / IE 4-5 style) */}
      <div className="border-t border-[#ffffff] bg-[#d4d0c8] px-[6px] py-[4px] dark:border-slate-600 dark:bg-[#1f242d] sm:px-[12px]">
        <div className="mx-auto flex max-w-[1200px] items-center gap-[5px] sm:gap-[8px]">
          <button
            type="button"
            onClick={onGoBack}
            disabled={!navState.canGoBack}
            aria-label="Page précédente"
            className="win98-btn flex h-[32px] shrink-0 items-center gap-[3px] px-[8px] text-[12px] font-bold"
          >
            <span aria-hidden="true">◀</span>
            <span className="hidden sm:inline">Précédent</span>
          </button>

          <button
            type="button"
            onClick={onGoHome}
            aria-label="Accueil du site rétro actuel"
            className="win98-btn flex h-[32px] shrink-0 items-center gap-[3px] px-[8px] text-[12px]"
          >
            <span aria-hidden="true">🏠</span>
            <span className="hidden md:inline">Accueil</span>
          </button>

          <span className="hidden shrink-0 font-retro-sans text-[12px] font-bold text-[#333333] dark:text-slate-300 md:inline">
            Adresse :
          </span>

          <div
            className="win98-inset flex h-[32px] min-w-0 flex-1 items-center px-[8px] font-retro-mono text-[12px] text-[#000000]"
            title={navState.url}
            aria-label="Adresse URL rétro actuelle"
          >
            <span className="truncate">{navState.url}</span>
          </div>

          <a
            href={navState.waybackUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="win98-btn flex h-[32px] shrink-0 items-center gap-[4px] px-[8px] text-[11px] font-bold text-[#000080] no-underline sm:text-[12px]"
            title="Voir l'archive correspondante sur web.archive.org"
          >
            <span>Wayback</span>
            <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </div>
  );
};
