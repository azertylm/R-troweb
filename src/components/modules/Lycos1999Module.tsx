import React, { useEffect, useImperativeHandle, useState } from 'react';
import { LYCOS_CATEGORIES, LYCOS_INITIAL_POLL, LYCOS_TOP_SEARCHES } from '../../data/lycosData';
import { RETRO_PAGES } from '../../data/retroPages';
import { PollOption, RetroNavigationState } from '../../types/retro';
import { buildWaybackUrl, calculatePollPercentages, searchRetroSites } from '../../utils/retroLogic';
import { RetroPageViewer } from '../RetroPageViewer';
import { RetroModuleHandle } from './Google1998Module';

interface Lycos1999ModuleProps {
  onNavChange: (state: RetroNavigationState) => void;
  isActive: boolean;
}

type LycosScope = 'web' | 'annuaire' | 'multimania';

type LycosView =
  | { type: 'home' }
  | { type: 'category'; categoryId: string }
  | { type: 'search'; query: string; scope: LycosScope }
  | { type: 'page'; slug: string }
  | { type: 'multimania-preview' };

const LycosLabradorSvg: React.FC = () => (
  <svg
    width="76"
    height="54"
    viewBox="0 0 76 54"
    aria-label="Illustration rétro du labrador noir Lycos"
    className="shrink-0"
  >
    {/* Yellow ground / collar halo */}
    <rect x="0" y="0" width="76" height="54" fill="#FFCC00" stroke="#003399" strokeWidth="2" />
    {/* Pixel-art style running black labrador */}
    <rect x="14" y="20" width="32" height="15" fill="#111111" />
    <rect x="42" y="12" width="16" height="13" fill="#111111" />
    {/* Snout */}
    <rect x="56" y="15" width="10" height="7" fill="#111111" />
    {/* Floppy ear */}
    <rect x="43" y="18" width="6" height="9" fill="#2A2A2A" />
    {/* Bright eye */}
    <rect x="52" y="15" width="2.5" height="2.5" fill="#FFFFFF" />
    {/* Red collar */}
    <rect x="40" y="21" width="5" height="11" fill="#CC0000" />
    {/* Tail wagging */}
    <rect x="6" y="15" width="10" height="4" fill="#111111" />
    <rect x="4" y="12" width="5" height="4" fill="#111111" />
    {/* Legs */}
    <rect x="16" y="35" width="6" height="12" fill="#111111" />
    <rect x="24" y="35" width="5" height="10" fill="#222222" />
    <rect x="38" y="35" width="6" height="12" fill="#111111" />
    <rect x="45" y="33" width="6" height="10" fill="#222222" />
    {/* Motion speed lines */}
    <line x1="3" y1="27" x2="11" y2="27" stroke="#003399" strokeWidth="2" />
    <line x1="5" y1="33" x2="12" y2="33" stroke="#003399" strokeWidth="2" />
  </svg>
);

export const Lycos1999Module = React.forwardRef<RetroModuleHandle, Lycos1999ModuleProps>(
  ({ onNavChange, isActive }, ref) => {
    const [history, setHistory] = useState<LycosView[]>([{ type: 'home' }]);
    const [searchQuery, setSearchQuery] = useState('');
    const [scope, setScope] = useState<LycosScope>('web');

    // Interactive Y2K Poll persisted in localStorage
    const [pollOptions, setPollOptions] = useState<PollOption[]>(() => {
      try {
        const raw = localStorage.getItem('retroweb_lycos_poll');
        return raw ? JSON.parse(raw) : LYCOS_INITIAL_POLL;
      } catch {
        return LYCOS_INITIAL_POLL;
      }
    });
    const [selectedPollChoice, setSelectedPollChoice] = useState<string>('pret');
    const [hasVotedPoll, setHasVotedPoll] = useState<boolean>(() => {
      try {
        return localStorage.getItem('retroweb_lycos_poll_voted') === 'true';
      } catch {
        return false;
      }
    });

    // MultiMania mini-builder preview state
    const [mmPseudo, setMmPseudo] = useState('cyber_alex99');
    const [mmTitle, setMmTitle] = useState('Bienvenue sur ma Page Perso !');
    const [mmBgColor, setMmBgColor] = useState('#000066');

    const currentView = history[history.length - 1];

    const pushView = (v: LycosView) => setHistory((prev) => [...prev, v]);
    const goBack = () => setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    const goHome = () => setHistory([{ type: 'home' }]);

    useImperativeHandle(ref, () => ({ goBack, goHome }));

    useEffect(() => {
      if (!isActive) return;
      const canGoBack = history.length > 1;
      if (currentView.type === 'home') {
        onNavChange({
          url: 'http://www.lycos.fr/',
          waybackUrl: 'https://web.archive.org/web/19991128/http://www.lycos.fr/',
          canGoBack,
        });
      } else if (currentView.type === 'category') {
        onNavChange({
          url: `http://www.lycos.fr/annuaire/${currentView.categoryId}/`,
          waybackUrl: `https://web.archive.org/web/19991128/http://www.lycos.fr/`,
          canGoBack,
        });
      } else if (currentView.type === 'search') {
        const q = encodeURIComponent(currentView.query).replace(/%20/g, '+');
        onNavChange({
          url: `http://www.lycos.fr/cgi-bin/pursuit?query=${q}&cat=${currentView.scope}`,
          waybackUrl: 'https://web.archive.org/web/19991128/http://www.lycos.fr/',
          canGoBack,
        });
      } else if (currentView.type === 'multimania-preview') {
        onNavChange({
          url: `http://www.multimania.fr/${mmPseudo || 'membre'}/`,
          waybackUrl: 'https://web.archive.org/web/19991128/http://www.multimania.fr/',
          canGoBack,
        });
      } else {
        const found = RETRO_PAGES.find((p) => p.slug === currentView.slug);
        onNavChange({
          url: found ? found.url : 'http://www.lycos.fr/',
          waybackUrl: found ? found.waybackUrl : buildWaybackUrl('http://www.lycos.fr/', '19991128'),
          canGoBack,
        });
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isActive, history, mmPseudo]);

    const handleSearchSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      pushView({ type: 'search', query: searchQuery.trim() || 'France', scope });
    };

    const handlePollVote = (e: React.FormEvent) => {
      e.preventDefault();
      const updated = pollOptions.map((opt) =>
        opt.id === selectedPollChoice ? { ...opt, votes: opt.votes + 1 } : opt
      );
      setPollOptions(updated);
      setHasVotedPoll(true);
      try {
        localStorage.setItem('retroweb_lycos_poll', JSON.stringify(updated));
        localStorage.setItem('retroweb_lycos_poll_voted', 'true');
      } catch {
        // ignore
      }
    };

    const pollStats = calculatePollPercentages(pollOptions);
    const totalPollVotes = pollOptions.reduce((sum, o) => sum + o.votes, 0);

    if (currentView.type === 'page') {
      const page = RETRO_PAGES.find((p) => p.slug === currentView.slug) || RETRO_PAGES[0];
      return (
        <div className="min-h-[calc(100vh-190px)] bg-[#FFF8CC] px-[8px] py-[8px] dark:bg-slate-950">
          <RetroPageViewer
            page={page}
            onNavigateSlug={(slug) => pushView({ type: 'page', slug })}
            onBackToOrigin={goBack}
            originLabel="Lycos 1999"
          />
        </div>
      );
    }

    return (
      <div className="min-h-[calc(100vh-190px)] bg-[#FFFFFF] px-[8px] py-[10px] font-retro-verdana text-[#000000] dark:bg-slate-900 dark:text-slate-100 sm:px-[14px]">
        <div className="mx-auto max-w-[1020px] border-2 border-[#003399] bg-white dark:border-blue-800 dark:bg-slate-900">
          {/* LYCOS FRANCE 1999-2000 HEADER */}
          <div className="border-b-2 border-[#003399] bg-[#FFCC00] p-[10px] text-[#000000]">
            <div className="flex flex-col items-start justify-between gap-[10px] sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={goHome}
                className="flex cursor-pointer items-center gap-[10px] bg-transparent p-0 text-left"
              >
                <LycosLabradorSvg />
                <div>
                  <div className="font-retro-sans text-[28px] font-black leading-none tracking-tight text-[#003399] sm:text-[34px]">
                    LYCOS<span className="text-[16px] text-[#CC0000]">.fr</span>
                  </div>
                  <div className="mt-[2px] font-retro-serif text-[14px] font-bold italic text-[#000000]">
                    « Va chercher ! » — Portail francophone 1999
                  </div>
                </div>
              </button>

              <div className="border border-[#003399] bg-[#FFFFFF] px-[10px] py-[5px] text-[11px] font-bold text-[#003399]">
                Dimanche 28 Novembre 1999 • Connexion 56k
              </div>
            </div>

            {/* Search bar + Radio selector */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-[10px] border border-[#003399] bg-[#003399] p-[10px] text-[#FFFFFF]"
            >
              <div className="flex flex-col gap-[6px] sm:flex-row">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un site, un MP3, une page perso..."
                  aria-label="Recherche Lycos France 1999"
                  className="win98-inset min-w-0 flex-1 px-[8px] py-[6px] text-[15px] text-[#000000]"
                />
                <button
                  type="submit"
                  className="win98-btn min-h-[38px] px-[16px] py-[6px] text-[13px] font-bold text-[#003399]"
                >
                  Va chercher !
                </button>
              </div>
              <fieldset className="mt-[8px] flex flex-wrap gap-x-[16px] gap-y-[6px] border-0 p-0 text-[12px]">
                <legend className="sr-only">Zone de recherche Lycos</legend>
                {(
                  [
                    { id: 'web', label: 'Le Web francophone' },
                    { id: 'annuaire', label: 'L’Annuaire Lycos' },
                    { id: 'multimania', label: 'Pages Perso MultiMania' },
                  ] as const
                ).map((item) => (
                  <label key={item.id} className="flex cursor-pointer items-center gap-[5px]">
                    <input
                      type="radio"
                      name="lycos-scope"
                      value={item.id}
                      checked={scope === item.id}
                      onChange={() => setScope(item.id)}
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </fieldset>
            </form>
          </div>

          {/* CONTENT AREA */}
          {currentView.type === 'multimania-preview' && (
            <div className="p-[14px]">
              <div className="mb-[12px] flex flex-wrap items-center justify-between gap-[8px] border-b border-[#003399] pb-[8px]">
                <h2 className="font-retro-sans text-[18px] font-bold text-[#003399] dark:text-blue-300">
                  Aperçu MultiMania — Créez votre Page Perso (20 Mo offerts !)
                </h2>
                <button type="button" onClick={goBack} className="win98-btn px-[10px] py-[5px] text-[12px] font-bold">
                  ← Retour Lycos
                </button>
              </div>

              <div className="grid grid-cols-1 gap-[14px] md:grid-cols-2">
                <div className="space-y-[10px] border border-[#003399] bg-[#F0F4FF] p-[12px] text-[#000000] dark:bg-slate-800 dark:text-slate-100">
                  <div className="text-[13px] font-bold">Personnalisez votre page HTML 1999 :</div>
                  <div>
                    <label htmlFor="mm-pseudo" className="block text-[12px] font-bold">
                      Votre pseudo MultiMania :
                    </label>
                    <input
                      id="mm-pseudo"
                      type="text"
                      value={mmPseudo}
                      onChange={(e) => setMmPseudo(e.target.value)}
                      className="win98-inset mt-[3px] w-full px-[8px] py-[5px] text-[14px] text-[#000000]"
                    />
                  </div>
                  <div>
                    <label htmlFor="mm-title" className="block text-[12px] font-bold">
                      Titre du bandeau :
                    </label>
                    <input
                      id="mm-title"
                      type="text"
                      value={mmTitle}
                      onChange={(e) => setMmTitle(e.target.value)}
                      className="win98-inset mt-[3px] w-full px-[8px] py-[5px] text-[14px] text-[#000000]"
                    />
                  </div>
                  <div>
                    <span className="block text-[12px] font-bold">Couleur de fond :</span>
                    <div className="mt-[4px] flex gap-[6px]">
                      {[
                        { label: 'Bleu Nuit', hex: '#000066' },
                        { label: 'Noir Matrix', hex: '#001A00' },
                        { label: 'Bordeaux', hex: '#4A001F' },
                      ].map((c) => (
                        <button
                          key={c.hex}
                          type="button"
                          onClick={() => setMmBgColor(c.hex)}
                          className="win98-btn px-[8px] py-[4px] text-[12px]"
                        >
                          {c.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => pushView({ type: 'page', slug: 'multimania' })}
                    className="retro-link text-[13px] font-bold dark:text-blue-300"
                  >
                    Ouvrir le portail MultiMania complet »
                  </button>
                </div>

                {/* Live 1999 Page Perso Preview */}
                <div
                  className="border-2 border-[#000000] p-[14px] text-center text-[#FFFFFF]"
                  style={{ backgroundColor: mmBgColor }}
                >
                  <div className="mb-[6px] bg-[#FFFF00] px-[6px] py-[2px] font-retro-mono text-[11px] font-bold text-[#000000]">
                    http://www.multimania.fr/{mmPseudo || 'membre'}/
                  </div>
                  <div className="my-[10px] font-retro-serif text-[20px] font-bold text-[#FFFF00]">{mmTitle}</div>
                  <p className="text-[13px]">
                    Salut ! Je m’appelle <strong>{mmPseudo || 'membre'}</strong>. Ce site est encore{' '}
                    <span className="bg-[#FF6600] px-[4px] font-bold text-[#000000]">EN CONSTRUCTION</span> !
                  </p>
                  <div className="mx-auto mt-[12px] inline-block border border-[#FFFFFF] bg-[#000000] px-[10px] py-[4px] font-retro-mono text-[14px] text-[#00FF00]">
                    Visiteur n° 000042
                  </div>
                  <div className="mt-[10px] font-retro-mono text-[11px] text-[#CCCCCC]">
                    Espace utilisé : 0,4 Mo / 20 Mo gratuits MultiMania
                  </div>
                </div>
              </div>
            </div>
          )}

          {currentView.type === 'category' && (
            <div className="p-[14px]">
              {(() => {
                const cat = LYCOS_CATEGORIES.find((c) => c.id === currentView.categoryId) || LYCOS_CATEGORIES[0];
                const sites = RETRO_PAGES.filter((p) => cat.featuredSlugs.includes(p.slug));
                return (
                  <div>
                    <div className="mb-[12px] flex flex-wrap items-center justify-between gap-[8px] border-b-2 border-[#FFCC00] pb-[8px]">
                      <div>
                        <div className="text-[11px] text-[#555555] dark:text-slate-400">
                          <button type="button" onClick={goHome} className="retro-link dark:text-blue-300">
                            Accueil Lycos
                          </button>{' '}
                          &gt; Annuaire &gt; <strong>{cat.title}</strong>
                        </div>
                        <h2 className="mt-[3px] font-retro-sans text-[20px] font-bold text-[#003399] dark:text-blue-300">
                          {cat.title}
                        </h2>
                      </div>
                      <button type="button" onClick={goBack} className="win98-btn px-[10px] py-[5px] text-[12px] font-bold">
                        ← Retour
                      </button>
                    </div>

                    <div className="mb-[12px] flex flex-wrap gap-[8px] border border-[#003399] bg-[#FFFCE0] p-[8px] text-[12px] text-[#000000]">
                      <strong>Sous-rubriques :</strong>
                      {cat.subLinks.map((sub, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => pushView({ type: 'search', query: sub, scope: 'web' })}
                          className="retro-link"
                        >
                          {sub}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-[12px]">
                      {sites.map((site) => (
                        <div
                          key={site.slug}
                          className="border border-[#CCCCCC] bg-[#FAFAFA] p-[10px] dark:border-slate-700 dark:bg-slate-800"
                        >
                          <button
                            type="button"
                            onClick={() => pushView({ type: 'page', slug: site.slug })}
                            className="retro-link text-left text-[15px] font-bold dark:text-blue-300"
                          >
                            {site.title}
                          </button>
                          <p className="mt-[4px] text-[13px] text-[#333333] dark:text-slate-300">{site.snippet}</p>
                          <div className="mt-[4px] font-retro-mono text-[11px] text-[#006600] dark:text-emerald-400">
                            {site.url} — {site.sizeKb} Ko
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {currentView.type === 'search' && (
            <div className="p-[14px]">
              {(() => {
                const results = searchRetroSites(currentView.query, RETRO_PAGES, currentView.scope);
                return (
                  <div>
                    <div className="mb-[12px] flex flex-wrap items-center justify-between gap-[8px] border-b border-[#003399] pb-[8px]">
                      <div className="text-[14px]">
                        Résultats Lycos pour <strong>« {currentView.query} »</strong> ({results.length} site
                        {results.length > 1 ? 's' : ''})
                      </div>
                      <button type="button" onClick={goHome} className="win98-btn px-[10px] py-[5px] text-[12px] font-bold">
                        ← Accueil Lycos
                      </button>
                    </div>

                    {results.length > 0 ? (
                      <div className="space-y-[12px]">
                        {results.map((site) => (
                          <div key={site.slug} className="border-b border-[#DDDDDD] pb-[10px] dark:border-slate-700">
                            <button
                              type="button"
                              onClick={() => pushView({ type: 'page', slug: site.slug })}
                              className="retro-link text-left text-[15px] font-bold dark:text-blue-300"
                            >
                              {site.title}
                            </button>
                            <p className="mt-[3px] text-[13px]">{site.snippet}</p>
                            <div className="mt-[2px] font-retro-mono text-[11px] text-[#006600] dark:text-emerald-400">
                              {site.url} • Catégorie : {site.category}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="border border-[#003399] bg-[#FFFCE0] p-[12px] text-[14px] text-[#000000]">
                        Le labrador n’a rien trouvé dans ce périmètre pour « {currentView.query} ». Essayez{' '}
                        <button
                          type="button"
                          onClick={() => pushView({ type: 'search', query: currentView.query, scope: 'web' })}
                          className="retro-link font-bold"
                        >
                          tout le Web francophone
                        </button>{' '}
                        ou consultez{' '}
                        <a
                          href={`https://web.archive.org/web/*/${encodeURIComponent(currentView.query)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="retro-link font-bold"
                        >
                          web.archive.org ↗
                        </a>
                        .
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          )}

          {currentView.type === 'home' && (
            <div className="grid grid-cols-1 gap-[12px] p-[10px] lg:grid-cols-[1fr_290px] sm:p-[14px]">
              {/* Left Main Column: 2-Column Thematic Directory */}
              <div>
                <div className="mb-[8px] border border-[#003399] bg-[#003399] px-[10px] py-[5px] text-[13px] font-bold text-[#FFCC00]">
                  L’ANNUAIRE THÉMATIQUE LYCOS FRANCE
                </div>
                <div className="grid grid-cols-1 gap-[8px] md:grid-cols-2">
                  {LYCOS_CATEGORIES.map((cat) => (
                    <div
                      key={cat.id}
                      className="border border-[#003399] bg-[#FFFFFF] p-[10px] dark:border-slate-700 dark:bg-slate-800"
                    >
                      <h2 className="text-[15px] font-bold">
                        <button
                          type="button"
                          onClick={() => pushView({ type: 'category', categoryId: cat.id })}
                          className="retro-link text-left font-bold dark:text-blue-300"
                        >
                          ■ {cat.title}
                        </button>
                      </h2>
                      <div className="mt-[4px] flex flex-wrap gap-x-[6px] gap-y-[2px] text-[12px] text-[#333333] dark:text-slate-300">
                        {cat.subLinks.map((sub, idx) => (
                          <React.Fragment key={sub}>
                            <button
                              type="button"
                              onClick={() => pushView({ type: 'category', categoryId: cat.id })}
                              className="cursor-pointer underline hover:text-[#CC0000]"
                            >
                              {sub}
                            </button>
                            {idx < cat.subLinks.length - 1 && <span aria-hidden="true">,</span>}
                          </React.Fragment>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                {/* MultiMania 20 Mo Promo Banner */}
                <div className="mt-[12px] border-2 border-[#003399] bg-[#FFF5B8] p-[12px] text-[#000000]">
                  <div className="flex flex-col items-start justify-between gap-[10px] sm:flex-row sm:items-center">
                    <div>
                      <div className="font-retro-sans text-[15px] font-black text-[#003399]">
                        Créez votre page perso gratuite sur MultiMania (20 Mo offerts !)
                      </div>
                      <p className="mt-[3px] text-[12px]">
                        Accès FTP gratuit, compteur de visites, livre d’or et adresse courte multimania.fr/votre_pseudo !
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => pushView({ type: 'multimania-preview' })}
                      className="win98-btn shrink-0 px-[12px] py-[7px] text-[12px] font-bold text-[#003399]"
                    >
                      Essayer MultiMania »
                    </button>
                  </div>
                </div>
              </div>

              {/* Right Portal Sidebar: Top 5 + Y2K Poll */}
              <aside className="space-y-[12px]">
                {/* Top 5 Weekly Searches */}
                <div className="border border-[#003399] bg-[#FFFCE6] text-[#000000] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                  <div className="bg-[#FFCC00] px-[10px] py-[5px] text-[12px] font-black text-[#003399]">
                    TOP 5 DES RECHERCHES DE LA SEMAINE
                  </div>
                  <ol className="divide-y divide-[#E5D88A] px-[10px] py-[6px] text-[13px] dark:divide-slate-700">
                    {LYCOS_TOP_SEARCHES.map((item) => (
                      <li key={item.rank} className="flex items-center justify-between py-[5px]">
                        <button
                          type="button"
                          onClick={() => {
                            setSearchQuery(item.query);
                            pushView({ type: 'search', query: item.query, scope: 'web' });
                          }}
                          className="retro-link font-bold dark:text-blue-300"
                        >
                          {item.rank}. {item.label}
                        </button>
                        <span className="font-retro-mono text-[11px] text-[#CC0000] dark:text-amber-300">▲ HOT</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Interactive Y2K Poll */}
                <div className="border border-[#003399] bg-[#F2F6FF] text-[#000000] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                  <div className="bg-[#003399] px-[10px] py-[5px] text-[12px] font-bold text-[#FFFFFF]">
                    SONDAGE DES INTERNAUTES
                  </div>
                  <div className="p-[10px]">
                    <div className="mb-[8px] text-[13px] font-bold">
                      Êtes-vous prêt pour le bug de l’an 2000 ?
                    </div>

                    {!hasVotedPoll ? (
                      <form onSubmit={handlePollVote} className="space-y-[6px] text-[12px]">
                        {pollOptions.map((opt) => (
                          <label key={opt.id} className="flex cursor-pointer items-start gap-[6px]">
                            <input
                              type="radio"
                              name="lycos-y2k-poll"
                              value={opt.id}
                              checked={selectedPollChoice === opt.id}
                              onChange={() => setSelectedPollChoice(opt.id)}
                              className="mt-[3px]"
                            />
                            <span>{opt.label}</span>
                          </label>
                        ))}
                        <button type="submit" className="win98-btn mt-[8px] w-full py-[6px] text-[12px] font-bold">
                          Voter !
                        </button>
                      </form>
                    ) : (
                      <div className="space-y-[8px] text-[12px]">
                        {pollStats.map((opt) => (
                          <div key={opt.id}>
                            <div className="flex justify-between gap-[6px]">
                              <span>{opt.label}</span>
                              <strong className="tabular-nums">{opt.percent}%</strong>
                            </div>
                            <div className="mt-[2px] h-[10px] w-full border border-[#003399] bg-[#FFFFFF]">
                              <div
                                className="h-full bg-[#FFCC00]"
                                style={{ width: `${opt.percent}%` }}
                              />
                            </div>
                          </div>
                        ))}
                        <div className="flex items-center justify-between pt-[4px] text-[11px] text-[#555555] dark:text-slate-300">
                          <span className="tabular-nums">{totalPollVotes} votes enregistrés</span>
                          <button
                            type="button"
                            onClick={() => setHasVotedPoll(false)}
                            className="retro-link dark:text-blue-300"
                          >
                            Revoter
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </aside>
            </div>
          )}

          {/* Lycos Footer */}
          <footer className="border-t-2 border-[#003399] bg-[#FFCC00] px-[10px] py-[8px] text-center text-[11px] font-bold text-[#003399]">
            Copyright © 1999 Lycos France — Réseau Lycos Europe / MultiMania — Optimisé pour 800x600
          </footer>
        </div>
      </div>
    );
  }
);

Lycos1999Module.displayName = 'Lycos1999Module';
