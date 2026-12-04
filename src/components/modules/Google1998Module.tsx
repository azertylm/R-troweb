import React, { useEffect, useImperativeHandle, useState } from 'react';
import { RETRO_PAGES } from '../../data/retroPages';
import { RetroNavigationState, RetroPage } from '../../types/retro';
import { buildWaybackUrl, searchRetroSites } from '../../utils/retroLogic';
import { RetroPageViewer } from '../RetroPageViewer';

export interface RetroModuleHandle {
  goBack: () => void;
  goHome: () => void;
}

interface Google1998ModuleProps {
  onNavChange: (state: RetroNavigationState) => void;
  isActive: boolean;
}

type GoogleView =
  | { type: 'home' }
  | { type: 'results'; query: string }
  | { type: 'page'; slug: string }
  | { type: 'advanced' }
  | { type: 'preferences' }
  | { type: 'about' };

const GoogleBetaLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className={`inline-flex flex-col items-center select-none ${compact ? '' : 'mb-[8px]'}`}>
    <div
      className={`font-retro-serif font-bold tracking-[-0.04em] leading-none ${
        compact ? 'text-[30px]' : 'text-[54px] sm:text-[68px]'
      }`}
      style={{ textShadow: '2px 2px 0px #cccccc' }}
      aria-label="Google! Beta"
    >
      <span style={{ color: '#1849C6' }}>G</span>
      <span style={{ color: '#D93025' }}>o</span>
      <span style={{ color: '#D4A017' }}>o</span>
      <span style={{ color: '#1849C6' }}>g</span>
      <span style={{ color: '#15803D' }}>l</span>
      <span style={{ color: '#D93025' }}>e</span>
      <span style={{ color: '#1849C6' }}>!</span>
    </div>
    {!compact && (
      <span className="mt-[2px] font-retro-sans text-[11px] font-bold tracking-[0.25em] text-[#666666] dark:text-slate-400">
        BETA
      </span>
    )}
  </div>
);

export const Google1998Module = React.forwardRef<RetroModuleHandle, Google1998ModuleProps>(
  ({ onNavChange, isActive }, ref) => {
    const [history, setHistory] = useState<GoogleView[]>([{ type: 'home' }]);
    const [queryInput, setQueryInput] = useState('');
    const [resultsPerPage, setResultsPerPage] = useState<number>(() => {
      try {
        return Number(localStorage.getItem('retroweb_google_rpp')) || 10;
      } catch {
        return 10;
      }
    });
    const [visitedSlugs, setVisitedSlugs] = useState<Record<string, boolean>>(() => {
      try {
        return JSON.parse(localStorage.getItem('retroweb_google_visited') || '{}');
      } catch {
        return {};
      }
    });
    const [advExact, setAdvExact] = useState('');
    const [advCategory, setAdvCategory] = useState('all');

    const currentView = history[history.length - 1];

    const pushView = (view: GoogleView) => {
      setHistory((prev) => [...prev, view]);
    };

    const goBack = () => {
      setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    };

    const goHome = () => {
      setHistory([{ type: 'home' }]);
      setQueryInput('');
    };

    useImperativeHandle(ref, () => ({ goBack, goHome }));

    const computeNavState = (): RetroNavigationState => {
      const canGoBack = history.length > 1;
      if (currentView.type === 'home') {
        return {
          url: 'http://www.google.com/intl/fr/',
          waybackUrl: 'https://web.archive.org/web/19981202230410/http://www.google.com/',
          canGoBack,
        };
      }
      if (currentView.type === 'results') {
        const encoded = encodeURIComponent(currentView.query).replace(/%20/g, '+');
        const url = `http://www.google.com/search?q=${encoded}&hl=fr&num=${resultsPerPage}`;
        return {
          url,
          waybackUrl: `https://web.archive.org/web/*/http://*${encodeURIComponent(currentView.query.trim())}*`,
          canGoBack,
        };
      }
      if (currentView.type === 'page') {
        const found = RETRO_PAGES.find((p) => p.slug === currentView.slug);
        return {
          url: found ? found.url : 'http://www.google.com/intl/fr/',
          waybackUrl: found ? found.waybackUrl : buildWaybackUrl('http://www.google.com/', '19991128'),
          canGoBack,
        };
      }
      if (currentView.type === 'advanced') {
        return {
          url: 'http://www.google.com/advanced_search?hl=fr',
          waybackUrl: 'https://web.archive.org/web/19990427/http://www.google.com/',
          canGoBack,
        };
      }
      if (currentView.type === 'preferences') {
        return {
          url: 'http://www.google.com/preferences?hl=fr',
          waybackUrl: 'https://web.archive.org/web/19990427/http://www.google.com/',
          canGoBack,
        };
      }
      return {
        url: 'http://www.google.com/about.html',
        waybackUrl: 'https://web.archive.org/web/19981202/http://www.google.com/about.html',
        canGoBack,
      };
    };

    useEffect(() => {
      if (isActive) {
        onNavChange(computeNavState());
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isActive, history, resultsPerPage]);

    const openRetroPage = (slug: string) => {
      setVisitedSlugs((prev) => {
        const next = { ...prev, [slug]: true };
        try {
          localStorage.setItem('retroweb_google_visited', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      pushView({ type: 'page', slug });
    };

    const runSearch = (q: string) => {
      const cleaned = q.trim();
      setQueryInput(cleaned);
      pushView({ type: 'results', query: cleaned || 'web francophone' });
    };

    const handleSearchSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      runSearch(queryInput);
    };

    const handleLucky = () => {
      const matches = queryInput.trim() ? searchRetroSites(queryInput, RETRO_PAGES) : RETRO_PAGES;
      const pool = matches.length > 0 ? matches : RETRO_PAGES;
      const picked = pool[Math.floor(Math.random() * pool.length)];
      openRetroPage(picked.slug);
    };

    if (currentView.type === 'page') {
      const page = RETRO_PAGES.find((p) => p.slug === currentView.slug) || RETRO_PAGES[0];
      return (
        <div className="min-h-[calc(100vh-190px)] bg-[#E6E6E6] px-[8px] py-[8px] dark:bg-slate-950">
          <RetroPageViewer
            page={page}
            onNavigateSlug={openRetroPage}
            onBackToOrigin={goBack}
            originLabel="Google 1998"
          />
        </div>
      );
    }

    if (currentView.type === 'results') {
      const matchedPages: RetroPage[] = searchRetroSites(currentView.query, RETRO_PAGES).slice(0, resultsPerPage);
      const encodedQuery = encodeURIComponent(currentView.query);
      const waybackSearchUrl = `https://web.archive.org/web/*/${encodedQuery}`;

      return (
        <div className="min-h-[calc(100vh-190px)] bg-white px-[12px] py-[12px] font-retro-sans text-[#000000] dark:bg-slate-900 dark:text-slate-100">
          {/* Top compact SERP header */}
          <div className="mx-auto max-w-[920px]">
            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col items-start gap-[10px] border-b border-[#CCCCCC] pb-[12px] dark:border-slate-700 sm:flex-row sm:items-center"
            >
              <button
                type="button"
                onClick={goHome}
                className="cursor-pointer bg-transparent p-0"
                aria-label="Retour à la page d'accueil Google 1998"
              >
                <GoogleBetaLogo compact />
              </button>
              <div className="flex w-full flex-1 flex-wrap items-center gap-[6px]">
                <input
                  type="text"
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  aria-label="Rechercher sur Google 1998"
                  className="win98-inset min-w-0 flex-1 px-[8px] py-[6px] text-[15px] text-[#000000]"
                />
                <button type="submit" className="win98-btn px-[12px] py-[6px] text-[13px] font-bold">
                  Recherche Google
                </button>
              </div>
            </form>

            {/* Authentic 1999 light-blue results strip */}
            <div className="mt-[8px] flex flex-wrap items-center justify-between gap-[6px] border-t-2 border-[#3366CC] bg-[#E5ECF9] px-[10px] py-[5px] text-[13px] text-[#000000] dark:bg-slate-800 dark:text-slate-100">
              <span>
                <strong>Web</strong> — Résultats pour <strong>« {currentView.query} »</strong>
              </span>
              <span className="tabular-nums">
                {matchedPages.length > 0
                  ? `1 - ${matchedPages.length} sur environ ${matchedPages.length * 42} (0,14 secondes)`
                  : '0 résultat exact dans la base 1999 (0,09 secondes)'}
              </span>
            </div>

            {/* Results list */}
            {matchedPages.length > 0 ? (
              <div className="mt-[16px] space-y-[18px]">
                {matchedPages.map((page) => {
                  const isVisited = !!visitedSlugs[page.slug];
                  return (
                    <article key={page.slug} className="max-w-[720px]">
                      <h2 className="text-[16px] font-normal leading-snug">
                        <button
                          type="button"
                          onClick={() => openRetroPage(page.slug)}
                          className={`text-left ${
                            isVisited
                              ? 'retro-link-visited dark:text-purple-300'
                              : 'retro-link dark:text-blue-300'
                          }`}
                        >
                          {page.title}
                        </button>
                      </h2>
                      <p className="mt-[3px] text-[14px] leading-snug text-[#222222] dark:text-slate-300">
                        {page.snippet}
                      </p>
                      <div className="mt-[3px] flex flex-wrap items-center gap-[8px] font-retro-sans text-[12px]">
                        <span className="text-[#008000] dark:text-emerald-400">
                          {page.url} — {page.sizeKb} Ko — {page.date}
                        </span>
                        <button
                          type="button"
                          onClick={() => openRetroPage(page.slug)}
                          className="text-[#6666CC] underline hover:text-[#CC0000] dark:text-indigo-300"
                        >
                          En cache
                        </button>
                        <a
                          href={page.waybackUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#6666CC] underline hover:text-[#CC0000] dark:text-indigo-300"
                        >
                          Archive 1999 ↗
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-[16px] space-y-[16px]">
                <div className="border border-[#CCCCCC] bg-[#FFFFE6] p-[12px] text-[14px] text-[#000000] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100">
                  <p className="mb-[8px]">
                    Aucun site de l’archive locale 1999 ne correspond exactement à{' '}
                    <strong>« {currentView.query} »</strong>. Voici des pistes crédibles d’époque et un accès direct aux archives réelles :
                  </p>
                  <a
                    href={waybackSearchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="win98-btn inline-block px-[12px] py-[7px] text-[13px] font-bold text-[#000080] no-underline"
                  >
                    Voir cette recherche sur la Wayback Machine (web.archive.org) ↗
                  </a>
                </div>

                {/* Credible 1999 fallback results */}
                <div className="space-y-[14px]">
                  {[
                    {
                      title: `Annuaire Francophone 1999 — Dossier « ${currentView.query} »`,
                      url: `http://www.multimania.fr/archive99/${currentView.query.toLowerCase().replace(/\s+/g, '-')}/`,
                      snippet: `Page personnelle hébergée sur MultiMania dédiée à ${currentView.query} : liens utiles, forum Usenet fr.* et livre d’or des visiteurs.`,
                      targetSlug: 'multimania',
                    },
                    {
                      title: `Forum Usenet fr.misc — Discussions autour de ${currentView.query}`,
                      url: `http://www.club-internet.fr/usenet/fr-misc/`,
                      snippet: `Fils de discussion archivés en 1999 par les internautes de Club-Internet et Wanadoo concernant ${currentView.query}.`,
                      targetSlug: 'club-internet',
                    },
                    {
                      title: `Télécharger des guides et freewares liés à ${currentView.query}`,
                      url: `http://www.telecharger.com/recherche/`,
                      snippet: `Sélection de logiciels gratuits Windows 98 / Mac OS 8 et documents texte .txt compressés en WinZip.`,
                      targetSlug: 'telecharger-com',
                    },
                  ].map((item, idx) => (
                    <article key={idx} className="max-w-[720px]">
                      <h3 className="text-[16px] font-normal">
                        <button
                          type="button"
                          onClick={() => openRetroPage(item.targetSlug)}
                          className="retro-link text-left dark:text-blue-300"
                        >
                          {item.title}
                        </button>
                      </h3>
                      <p className="mt-[2px] text-[14px] text-[#222222] dark:text-slate-300">{item.snippet}</p>
                      <div className="mt-[2px] text-[12px] text-[#008000] dark:text-emerald-400">
                        {item.url} — 14 Ko — 19 Nov 1999
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-[28px] border-t border-[#CCCCCC] pt-[12px] text-center font-retro-sans text-[12px] text-[#666666] dark:border-slate-700 dark:text-slate-400">
              Copyright ©1999 Google Inc. —{' '}
              <button type="button" onClick={goHome} className="retro-link dark:text-blue-300">
                Accueil Google!
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (currentView.type === 'advanced') {
      return (
        <div className="min-h-[calc(100vh-190px)] bg-white px-[14px] py-[18px] font-retro-sans text-[#000000] dark:bg-slate-900 dark:text-slate-100">
          <div className="mx-auto max-w-[680px]">
            <div className="mb-[14px] flex items-center justify-between border-b border-[#3366CC] pb-[8px]">
              <GoogleBetaLogo compact />
              <span className="font-bold text-[#003399] dark:text-blue-300">Recherche avancée (1999)</span>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const term = advExact.trim() || (advCategory !== 'all' ? advCategory : 'wanadoo');
                runSearch(term);
              }}
              className="space-y-[12px] border border-[#CCCCCC] bg-[#E5ECF9] p-[14px] dark:border-slate-700 dark:bg-slate-800"
            >
              <div>
                <label htmlFor="g-adv-exact" className="mb-[4px] block text-[14px] font-bold">
                  Avec tous les mots suivants :
                </label>
                <input
                  id="g-adv-exact"
                  type="text"
                  value={advExact}
                  onChange={(e) => setAdvExact(e.target.value)}
                  placeholder="ex. Winamp, PlayStation, Zidane..."
                  className="win98-inset w-full px-[8px] py-[6px] text-[15px] text-[#000000]"
                />
              </div>
              <div>
                <label htmlFor="g-adv-cat" className="mb-[4px] block text-[14px] font-bold">
                  Thématique francophone :
                </label>
                <select
                  id="g-adv-cat"
                  value={advCategory}
                  onChange={(e) => setAdvCategory(e.target.value)}
                  className="win98-inset w-full px-[8px] py-[6px] text-[15px] text-[#000000]"
                >
                  <option value="all">Tout le Web 1999</option>
                  <option value="Jeux Vidéo">Jeux Vidéo &amp; Soluces</option>
                  <option value="Musique">Musique &amp; MP3</option>
                  <option value="Informatique">Informatique &amp; 56k</option>
                  <option value="Pages Perso">Pages Perso MultiMania</option>
                </select>
              </div>
              <div className="flex gap-[8px]">
                <button type="submit" className="win98-btn px-[14px] py-[6px] text-[13px] font-bold">
                  Lancer la recherche
                </button>
                <button type="button" onClick={goBack} className="win98-btn px-[12px] py-[6px] text-[13px]">
                  Retour
                </button>
              </div>
            </form>
          </div>
        </div>
      );
    }

    if (currentView.type === 'preferences') {
      return (
        <div className="min-h-[calc(100vh-190px)] bg-white px-[14px] py-[18px] font-retro-sans text-[#000000] dark:bg-slate-900 dark:text-slate-100">
          <div className="mx-auto max-w-[620px]">
            <div className="mb-[14px] flex items-center justify-between border-b border-[#3366CC] pb-[8px]">
              <GoogleBetaLogo compact />
              <span className="font-bold text-[#003399] dark:text-blue-300">Préférences Google</span>
            </div>
            <div className="space-y-[12px] border border-[#CCCCCC] bg-[#F5F5F5] p-[14px] dark:border-slate-700 dark:bg-slate-800">
              <div>
                <label htmlFor="g-pref-rpp" className="mb-[4px] block text-[14px] font-bold">
                  Nombre de résultats affichés par page :
                </label>
                <select
                  id="g-pref-rpp"
                  value={resultsPerPage}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setResultsPerPage(val);
                    try {
                      localStorage.setItem('retroweb_google_rpp', String(val));
                    } catch {
                      // ignore
                    }
                  }}
                  className="win98-inset px-[8px] py-[6px] text-[15px] text-[#000000]"
                >
                  <option value={5}>5 résultats (idéal modem 28.8k)</option>
                  <option value={10}>10 résultats (standard 56k)</option>
                  <option value={20}>20 résultats (ligne RNIS / ADSL)</option>
                </select>
              </div>
              <button type="button" onClick={goHome} className="win98-btn px-[14px] py-[6px] text-[13px] font-bold">
                Enregistrer les préférences
              </button>
            </div>
          </div>
        </div>
      );
    }

    if (currentView.type === 'about') {
      return (
        <div className="min-h-[calc(100vh-190px)] bg-white px-[14px] py-[18px] font-retro-sans text-[#000000] dark:bg-slate-900 dark:text-slate-100">
          <div className="mx-auto max-w-[660px] space-y-[12px]">
            <GoogleBetaLogo compact />
            <h1 className="font-retro-serif text-[22px] font-bold">À propos de Google! (Version Bêta 1998-1999)</h1>
            <p className="text-[14px] leading-relaxed">
              Né en septembre 1998 dans un garage de Menlo Park (Californie) par Larry Page et Sergey Brin, Google! utilise
              l’algorithme PageRank pour classer les pages web selon leur pertinence, avec une page d’accueil ultra-légère qui
              charge en moins de deux secondes sur un modem 56k.
            </p>
            <p className="text-[14px] leading-relaxed">
              Dans RétroWeb, l’index contient {RETRO_PAGES.length} sites francophones emblématiques de 1998-2000 consultables
              directement dans ce navigateur d’époque.
            </p>
            <button type="button" onClick={goHome} className="win98-btn px-[14px] py-[6px] text-[13px] font-bold">
              ← Retour à Google!
            </button>
          </div>
        </div>
      );
    }

    // Home view — Faithful 1998-1999 Google! Beta page
    return (
      <div className="min-h-[calc(100vh-190px)] bg-[#FFFFFF] px-[12px] py-[26px] font-retro-sans text-[#000000] dark:bg-slate-900 dark:text-slate-100">
        <div className="mx-auto flex max-w-[780px] flex-col items-center text-center">
          <GoogleBetaLogo />

          {/* Classic 1998 #EEEEEE search box container */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-[10px] w-full border border-[#CCCCCC] bg-[#EEEEEE] px-[12px] py-[14px] dark:border-slate-700 dark:bg-slate-800"
          >
            <label htmlFor="google-1998-search" className="mb-[6px] block text-[14px] text-[#000000] dark:text-slate-100">
              Rechercher sur le Web avec Google :
            </label>
            <input
              id="google-1998-search"
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Ex. Wanadoo, FF7, Bug 2000, Winamp, Zidane..."
              className="win98-inset mx-auto block w-full max-w-[460px] px-[8px] py-[6px] text-[15px] text-[#000000]"
            />
            <div className="mt-[10px] flex flex-wrap items-center justify-center gap-[8px]">
              <button type="submit" className="win98-btn min-h-[36px] px-[14px] py-[6px] text-[13px] font-bold">
                Recherche Google
              </button>
              <button
                type="button"
                onClick={handleLucky}
                className="win98-btn min-h-[36px] px-[14px] py-[6px] text-[13px]"
              >
                J’ai de la chance
              </button>
            </div>
          </form>

          {/* Authentic 1998-1999 turquoise/gray 3-box table below search */}
          <div className="mt-[4px] grid w-full grid-cols-1 gap-[3px] text-[13px] md:grid-cols-3">
            <div className="border border-[#99CCCC] bg-[#7EE5DA] p-[10px] text-[#000000] dark:border-teal-800 dark:bg-teal-950 dark:text-teal-100">
              <div className="mb-[4px] font-bold">Recherches spéciales</div>
              <div className="flex flex-col items-center gap-[3px]">
                <button
                  type="button"
                  onClick={() => pushView({ type: 'advanced' })}
                  className="retro-link dark:text-blue-300"
                >
                  Recherche avancée
                </button>
                <button
                  type="button"
                  onClick={() => pushView({ type: 'preferences' })}
                  className="retro-link dark:text-blue-300"
                >
                  Préférences
                </button>
              </div>
            </div>

            <div className="border border-[#70CCC2] bg-[#70CCC2] p-[10px] text-[#000000] dark:border-teal-800 dark:bg-teal-900 dark:text-teal-100">
              <div className="mb-[4px] font-bold">Découvrir Google!</div>
              <div className="flex flex-col items-center gap-[3px]">
                <button
                  type="button"
                  onClick={() => pushView({ type: 'about' })}
                  className="retro-link dark:text-blue-300"
                >
                  À propos de Google
                </button>
                <button
                  type="button"
                  onClick={() => runSearch('MultiMania')}
                  className="retro-link dark:text-blue-300"
                >
                  Annuaire Pages Perso
                </button>
              </div>
            </div>

            <div className="border border-[#62B3AA] bg-[#62B3AA] p-[10px] text-[#000000] dark:border-teal-800 dark:bg-teal-950 dark:text-teal-100">
              <div className="mb-[4px] font-bold">Sites cultes 1998-1999</div>
              <div className="flex flex-wrap justify-center gap-x-[8px] gap-y-[3px]">
                {[
                  { label: 'Wanadoo', slug: 'wanadoo' },
                  { label: 'JeuxVideo', slug: 'jeuxvideo-1999' },
                  { label: 'Bug 2000', slug: 'bug-an-2000' },
                  { label: 'Winamp', slug: 'guide-mp3-winamp' },
                  { label: 'FF7', slug: 'soluce-ff7' },
                  { label: 'France 98', slug: 'coupe-du-monde-98' },
                ].map((site) => (
                  <button
                    key={site.slug}
                    type="button"
                    onClick={() => openRetroPage(site.slug)}
                    className="retro-link dark:text-blue-300"
                  >
                    {site.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Cult index quick suggestions */}
          <div className="mt-[22px] w-full border border-[#CCCCCC] bg-[#FAFAFA] p-[12px] text-left dark:border-slate-700 dark:bg-slate-800/60">
            <div className="mb-[8px] font-retro-verdana text-[12px] font-bold uppercase text-[#444444] dark:text-slate-300">
              Index francophone 1998-1999 ({RETRO_PAGES.length} pages archivées consultables) :
            </div>
            <div className="flex flex-wrap gap-x-[12px] gap-y-[6px] text-[13px]">
              {RETRO_PAGES.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => openRetroPage(p.slug)}
                  className={
                    visitedSlugs[p.slug]
                      ? 'retro-link-visited dark:text-purple-300'
                      : 'retro-link dark:text-blue-300'
                  }
                >
                  {p.title.split(' — ')[0].split(' - ')[0].trim()}
                </button>
              ))}
            </div>
          </div>

          {/* Authentic 1999 Footer */}
          <footer className="mt-[24px] space-y-[4px] text-[12px] text-[#555555] dark:text-slate-400">
            <div>Copyright ©1999 Google Inc.</div>
            <div className="font-retro-mono text-[11px]">
              Optimisé pour 800x600 • Connexion 56k • 25 000 000 de pages indexées
            </div>
          </footer>
        </div>
      </div>
    );
  }
);

Google1998Module.displayName = 'Google1998Module';
