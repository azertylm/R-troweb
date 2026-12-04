import React, { useEffect, useRef, useState } from 'react';
import {
  BarChart2,
  Crown,
  Heart,
  LayoutGrid,
  Moon,
  MoreHorizontal,
  Star,
  Sun,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

interface AlphabetteHeaderProps {
  bigMode: boolean;
  onToggleBigMode: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onResetHome: () => void;
  onReadAloud: () => void;
  isSpeaking: boolean;
}

interface SuiteApp {
  id: string;
  name: string;
  tagline: string;
  url: string;
  isNew?: boolean;
}

const SUITE_APPS: SuiteApp[] = [
  { id: 'retroweb', name: 'RétroWeb', tagline: 'Google 98, Lycos 99, Caramail & YouTube 2005', url: '#', isNew: true },
  { id: 'infoperso', name: 'Info Perso', tagline: 'Actualités locales et météo claire sans publicité', url: 'https://alphabette.fr' },
  { id: 'lexipro', name: 'LexiFacile', tagline: 'Dictionnaire, synonymes et conjugaison accessible', url: 'https://alphabette.fr' },
  { id: 'memozen', name: 'MémoZen', tagline: 'Notes simples, rappels et listes du quotidien', url: 'https://alphabette.fr', isNew: true },
  { id: 'radioretro', name: 'RadioClaire', tagline: 'Stations francophones en un clic sans coupures', url: 'https://alphabette.fr', isNew: true },
  { id: 'calculette', name: 'BudgetClair', tagline: 'Suivi dépenses et convertisseur Euro / Franc', url: 'https://alphabette.fr' },
];

type ActiveModal = null | 'apps' | 'news' | 'subscription' | 'donate' | 'install' | 'feedback' | 'language';

export const AlphabetteHeader: React.FC<AlphabetteHeaderProps> = ({
  bigMode,
  onToggleBigMode,
  darkMode,
  onToggleDarkMode,
  onResetHome,
  onReadAloud,
  isSpeaking,
}) => {
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [pinned, setPinned] = useState<boolean>(() => {
    try {
      return localStorage.getItem('retroweb_pinned') === 'true';
    } catch {
      return false;
    }
  });
  const [favorites, setFavorites] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('alphabette_favorites');
      return raw ? JSON.parse(raw) : { retroweb: true };
    } catch {
      return { retroweb: true };
    }
  });
  const [language, setLanguage] = useState<string>(() => {
    try {
      return localStorage.getItem('retroweb_lang') || 'FR';
    } catch {
      return 'FR';
    }
  });
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSent, setFeedbackSent] = useState(false);

  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        setActiveModal(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const toggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      try {
        localStorage.setItem('alphabette_favorites', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const handleTogglePin = () => {
    const next = !pinned;
    setPinned(next);
    try {
      localStorage.setItem('retroweb_pinned', String(next));
    } catch {
      // ignore
    }
    setMenuOpen(false);
    showToast(next ? 'RétroWeb épinglée dans vos favoris !' : 'Épingle retirée.');
  };

  const handleSimpleMode = () => {
    if (!bigMode) {
      onToggleBigMode();
    }
    setMenuOpen(false);
    showToast('Mode simple & grand confort activé.');
  };

  const handlePrint = () => {
    setMenuOpen(false);
    window.print();
  };

  const handleSubmitFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;
    try {
      const existing = JSON.parse(localStorage.getItem('retroweb_feedbacks') || '[]');
      existing.push({ text: feedbackText.trim(), date: new Date().toISOString() });
      localStorage.setItem('retroweb_feedbacks', JSON.stringify(existing));
    } catch {
      // ignore
    }
    setFeedbackText('');
    setFeedbackSent(true);
  };

  return (
    <>
      <header
        className="no-print sticky top-0 z-40 w-full select-none"
        style={{ fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }}
      >
        {/* 1. BARRE SUPÉRIEURE (Top Bar Écosystème) — tailles en px fixes */}
        <div
          className="flex w-full flex-nowrap items-center justify-between gap-[4px] bg-[#182334] px-[6px] text-white dark:bg-[#0b1220] sm:gap-[8px] sm:px-[16px]"
          style={{ height: '46px' }}
        >
          {/* Bloc de gauche */}
          <div className="flex min-w-0 items-center gap-[4px] sm:gap-[10px]">
            <a
              href="https://alphabette.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="flex shrink-0 items-center gap-[5px] rounded-[8px] py-[2px] text-white no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
              aria-label="Accueil Alphabette.fr"
            >
              <span
                className="flex h-[24px] w-[24px] shrink-0 items-center justify-center rounded-full bg-[#3355d1] text-[14px] font-bold leading-none text-white sm:h-[28px] sm:w-[28px] sm:text-[16px]"
              >
                a
              </span>
              <span
                className="whitespace-nowrap text-[13.5px] font-bold tracking-tight text-white sm:text-[17px]"
              >
                alphabette
              </span>
            </a>

            <a
              href="https://alphabette.eu"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Laboratoire Alphabette.eu"
              className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-white/10 text-[11px] font-semibold text-white no-underline transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:h-[36px] sm:w-[36px] sm:text-[13px]"
            >
              .eu
            </a>

            <button
              type="button"
              onClick={() => setActiveModal('apps')}
              aria-label="Toutes les applis de la suite Alphabette"
              className="flex h-[30px] w-[30px] shrink-0 cursor-pointer items-center justify-center gap-[6px] rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:h-[36px] sm:w-auto sm:px-[10px]"
            >
              <LayoutGrid size={15} aria-hidden="true" />
              <span className="hidden whitespace-nowrap font-medium sm:inline" style={{ fontSize: '12.5px' }}>
                Toutes les applis
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveModal('news')}
              aria-label="Nouveautés Alphabette"
              className="flex h-[30px] w-[30px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:h-[36px] sm:w-[36px]"
            >
              <span
                className="rounded-[4px] bg-gradient-to-b from-sky-200 to-sky-400 px-[3px] py-[1px] font-extrabold uppercase text-[#0f172a]"
                style={{ fontSize: '8.5px', lineHeight: '10px' }}
              >
                NEW
              </span>
            </button>
          </div>

          {/* Bloc de droite : Abonnement */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setActiveModal('subscription')}
              aria-label="Informations Abonnement Alphabette"
              className="flex h-[32px] cursor-pointer items-center gap-[4px] whitespace-nowrap rounded-full bg-white/10 px-[8px] text-[11.5px] font-bold text-[#fbbf24] transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 sm:h-[36px] sm:gap-[5px] sm:px-[14px] sm:text-[13.5px]"
              style={{
                border: '1.5px solid #f59e0b',
              }}
            >
              <Crown size={13} color="#f59e0b" aria-hidden="true" />
              <span>Abonnement</span>
            </button>
          </div>
        </div>

        {/* 2. BARRE INFÉRIEURE (Barre d'Application & Accessibilité) — tailles en px fixes */}
        <div
          className="flex w-full flex-nowrap items-center justify-between gap-[6px] border-b border-[#e2e8f0] bg-white px-[10px] dark:border-[#334155] dark:bg-[#0f172a] sm:px-[16px]"
          style={{ height: '54px' }}
        >
          {/* Bloc de gauche : Titre + Sous-titre */}
          <div className="min-w-0 flex-1">
            <button
              type="button"
              onClick={onResetHome}
              className="block max-w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              aria-label="Revenir à l'accueil de RétroWeb"
            >
              <div className="flex items-center gap-[5px]">
                <span
                  className="truncate font-bold tracking-tight text-[#3f51b5] dark:text-white text-[14.5px] sm:text-[20px]"
                  style={{ lineHeight: '1.15' }}
                >
                  RétroWeb
                </span>
                {pinned && (
                  <Star
                    size={13}
                    className="shrink-0 fill-amber-400 text-amber-500"
                    aria-label="Application épinglée"
                  />
                )}
              </div>
              <div
                className="truncate uppercase text-[#64748b] dark:text-slate-400 text-[9px] sm:text-[10.5px]"
                style={{ letterSpacing: '0.04em', lineHeight: '1.2', marginTop: '1px' }}
              >
                LE WEB 1998 – 2006
              </div>
            </button>
          </div>

          {/* Bloc de droite : 5 actions fixes */}
          <div className="flex shrink-0 items-center gap-[4px] sm:gap-[7px]">
            {/* 1. Bouton Don */}
            <button
              type="button"
              onClick={() => setActiveModal('donate')}
              aria-label="Faire un don pour soutenir Alphabette"
              className="flex cursor-pointer items-center justify-center rounded-[10px] bg-[#db2777] text-white transition-colors hover:bg-[#be185d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pink-500 w-[34px] h-[34px] sm:w-[38px] sm:h-[38px]"
            >
              <Heart size={17} className="fill-white text-white" aria-hidden="true" />
            </button>

            {/* 2. Bouton BIG */}
            <button
              type="button"
              onClick={onToggleBigMode}
              aria-pressed={bigMode}
              aria-label={bigMode ? 'Désactiver le mode grand texte BIG' : 'Activer le mode grand texte BIG'}
              className={`flex cursor-pointer items-center justify-center gap-[4px] rounded-[10px] font-bold text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 h-[34px] px-[8px] text-[12px] sm:h-[38px] sm:px-[11px] sm:text-[14px] ${
                bigMode ? 'bg-[#312e81] ring-2 ring-amber-400' : 'bg-[#4338ca] hover:bg-[#3730a3]'
              }`}
            >
              <span>BIG</span>
              <BarChart2 size={14} aria-hidden="true" />
            </button>

            {/* 3. Bouton Mode Nuit / Jour */}
            <button
              type="button"
              onClick={onToggleDarkMode}
              aria-label={darkMode ? 'Passer en mode jour' : 'Passer en mode nuit'}
              className="flex cursor-pointer items-center justify-center rounded-full border border-[#e2e8f0] bg-[#f1f5f9] transition-colors hover:bg-[#e2e8f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-[#334155] dark:bg-[#1e293b] dark:hover:bg-[#334155] w-[34px] h-[34px] sm:w-[38px] sm:h-[38px]"
            >
              {darkMode ? (
                <Sun size={17} color="#fbbf24" aria-hidden="true" />
              ) : (
                <Moon size={17} color="#334155" aria-hidden="true" />
              )}
            </button>

            {/* 4. Bouton Lecture à haute voix */}
            <button
              type="button"
              onClick={onReadAloud}
              aria-pressed={isSpeaking}
              aria-label={isSpeaking ? 'Arrêter la lecture à haute voix' : 'Lire la page à haute voix'}
              className={`flex cursor-pointer items-center justify-center rounded-full border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 w-[34px] h-[34px] sm:w-[38px] sm:h-[38px] ${
                isSpeaking
                  ? 'border-[#047857] bg-[#047857] text-white'
                  : 'border-[#e2e8f0] bg-[#f1f5f9] text-[#334155] hover:bg-[#e2e8f0] dark:border-[#334155] dark:bg-[#1e293b] dark:text-slate-200 dark:hover:bg-[#334155]'
              }`}
            >
              {isSpeaking ? <VolumeX size={17} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
            </button>

            {/* 5. Bouton Plus d'options (...) */}
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-label="Plus d'options"
                className="flex cursor-pointer items-center justify-center rounded-full border border-[#e2e8f0] bg-[#f1f5f9] text-[#334155] transition-colors hover:bg-[#e2e8f0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:border-[#334155] dark:bg-[#1e293b] dark:text-slate-200 dark:hover:bg-[#334155] w-[34px] h-[34px] sm:w-[38px] sm:h-[38px]"
              >
                <MoreHorizontal size={17} aria-hidden="true" />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  aria-label="Menu options RétroWeb"
                  className="absolute right-0 mt-[6px] rounded-[12px] border border-[#e2e8f0] bg-white py-[6px] shadow-xl dark:border-[#334155] dark:bg-[#1e293b]"
                  style={{ width: '260px', zIndex: 60 }}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleTogglePin}
                    className="flex w-full cursor-pointer items-center gap-[10px] px-[14px] py-[10px] text-left text-[14px] font-medium text-[#0f172a] hover:bg-[#f1f5f9] dark:text-slate-100 dark:hover:bg-[#334155]"
                  >
                    <span aria-hidden="true">⭐</span>
                    <span>{pinned ? 'Désépingler cette appli' : 'Épingler cette appli'}</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveModal('subscription');
                    }}
                    className="flex w-full cursor-pointer items-center gap-[10px] px-[14px] py-[10px] text-left text-[14px] font-medium text-[#0f172a] hover:bg-[#f1f5f9] dark:text-slate-100 dark:hover:bg-[#334155]"
                  >
                    <span aria-hidden="true">👤</span>
                    <span>Mon inscription</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSimpleMode}
                    className="flex w-full cursor-pointer items-center gap-[10px] px-[14px] py-[10px] text-left text-[14px] font-medium text-[#0f172a] hover:bg-[#f1f5f9] dark:text-slate-100 dark:hover:bg-[#334155]"
                  >
                    <span aria-hidden="true">🧘</span>
                    <span>Mode simple</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveModal('install');
                    }}
                    className="flex w-full cursor-pointer items-center gap-[10px] px-[14px] py-[10px] text-left text-[14px] font-medium text-[#0f172a] hover:bg-[#f1f5f9] dark:text-slate-100 dark:hover:bg-[#334155]"
                  >
                    <span aria-hidden="true">📱</span>
                    <span>Installer sur mon téléphone</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setFeedbackSent(false);
                      setActiveModal('feedback');
                    }}
                    className="flex w-full cursor-pointer items-center gap-[10px] px-[14px] py-[10px] text-left text-[14px] font-medium text-[#0f172a] hover:bg-[#f1f5f9] dark:text-slate-100 dark:hover:bg-[#334155]"
                  >
                    <span aria-hidden="true">💬</span>
                    <span>Donner mon avis</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handlePrint}
                    className="flex w-full cursor-pointer items-center gap-[10px] px-[14px] py-[10px] text-left text-[14px] font-medium text-[#0f172a] hover:bg-[#f1f5f9] dark:text-slate-100 dark:hover:bg-[#334155]"
                  >
                    <span aria-hidden="true">🖨️</span>
                    <span>Imprimer</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setMenuOpen(false);
                      setActiveModal('language');
                    }}
                    className="flex w-full cursor-pointer items-center justify-between px-[14px] py-[10px] text-left text-[14px] font-medium text-[#0f172a] hover:bg-[#f1f5f9] dark:text-slate-100 dark:hover:bg-[#334155]"
                  >
                    <span className="flex items-center gap-[10px]">
                      <span aria-hidden="true">🌐</span>
                      <span>Langue</span>
                    </span>
                    <span className="rounded bg-[#e2e8f0] px-[6px] py-[1px] text-[11px] font-bold text-[#334155] dark:bg-[#334155] dark:text-slate-200">
                      {language}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Confirmation Toast */}
      {toastMsg && (
        <div
          role="status"
          className="no-print fixed bottom-[16px] left-1/2 z-50 -translate-x-1/2 rounded-[10px] bg-[#182334] px-[16px] py-[10px] text-[14px] font-medium text-white shadow-lg"
        >
          {toastMsg}
        </div>
      )}

      {/* Modales Alphabette */}
      {activeModal && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-[16px]"
          onClick={() => setActiveModal(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="alphabette-modal-title"
            className="w-full max-w-[440px] rounded-[14px] border border-[#cbd5e1] bg-white p-[20px] text-[#0f172a] shadow-2xl dark:border-[#334155] dark:bg-[#1e293b] dark:text-slate-100"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-[14px] flex items-center justify-between gap-[10px] border-b border-[#e2e8f0] pb-[10px] dark:border-[#334155]">
              <h2 id="alphabette-modal-title" className="text-[18px] font-bold">
                {activeModal === 'apps' && 'Toutes les applis Alphabette'}
                {activeModal === 'news' && 'Nouveautés Alphabette'}
                {activeModal === 'subscription' && 'Abonnement Alphabette'}
                {activeModal === 'donate' && 'Soutenir Alphabette'}
                {activeModal === 'install' && 'Installer sur mon téléphone'}
                {activeModal === 'feedback' && 'Donner mon avis'}
                {activeModal === 'language' && 'Choisir la langue'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Fermer la fenêtre"
                className="flex h-[34px] w-[34px] cursor-pointer items-center justify-center rounded-full bg-[#f1f5f9] text-[#334155] hover:bg-[#e2e8f0] dark:bg-[#334155] dark:text-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            {activeModal === 'apps' && (
              <div className="space-y-[8px]">
                {SUITE_APPS.map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between gap-[10px] rounded-[8px] border border-[#e2e8f0] px-[12px] py-[10px] dark:border-[#334155]"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[15px]">{app.name}</div>
                      <div className="text-[13px] text-[#475569] dark:text-slate-300">{app.tagline}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(app.id)}
                      aria-label={favorites[app.id] ? `Retirer ${app.name} des favoris` : `Ajouter ${app.name} aux favoris`}
                      className="flex h-[36px] w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-[#f1f5f9] dark:hover:bg-[#334155]"
                    >
                      <span className="text-[18px]">{favorites[app.id] ? '⭐' : '☆'}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeModal === 'news' && (
              <div className="space-y-[8px]">
                {SUITE_APPS.filter((a) => a.isNew).map((app) => (
                  <div
                    key={app.id}
                    className="flex items-center justify-between gap-[10px] rounded-[8px] border border-[#e2e8f0] px-[12px] py-[10px] dark:border-[#334155]"
                  >
                    <div className="min-w-0">
                      <div className="font-bold text-[15px]">{app.name}</div>
                      <div className="text-[13px] text-[#475569] dark:text-slate-300">{app.tagline}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFavorite(app.id)}
                      aria-label={favorites[app.id] ? `Retirer ${app.name} des favoris` : `Ajouter ${app.name} aux favoris`}
                      className="flex h-[36px] w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-[#f1f5f9] dark:hover:bg-[#334155]"
                    >
                      <span className="text-[18px]">{favorites[app.id] ? '⭐' : '☆'}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}

            {activeModal === 'subscription' && (
              <div className="space-y-[12px] text-[15px] leading-relaxed">
                <p className="rounded-[10px] border border-amber-400 bg-amber-50 p-[12px] text-[#78350f] dark:bg-amber-950/50 dark:text-amber-200">
                  <strong>Lancement de l’abonnement payant le 7 mai :</strong>
                  <br />• <strong>15 € / an</strong> pour une application au choix
                  <br />• <strong>40 € / an</strong> pour toutes les applis de la suite Alphabette
                </p>
                <p className="text-[14px] text-[#475569] dark:text-slate-300">
                  Zéro publicité, zéro revente de données personnelles, un seul compte unifié sur Web et Android.
                </p>
              </div>
            )}

            {activeModal === 'donate' && (
              <div className="space-y-[12px] text-[15px] leading-relaxed">
                <p>
                  L’écosystème <strong>Alphabette</strong> est indépendant, sans publicité et conçu pour le confort de lecture de tous.
                </p>
                <p className="text-[14px] text-[#475569] dark:text-slate-300">
                  Vous pouvez soutenir l’hébergement et la préservation des outils numériques sur <strong>alphabette.fr</strong>.
                </p>
              </div>
            )}

            {activeModal === 'install' && (
              <div className="space-y-[10px] text-[14px] leading-relaxed">
                <p>
                  <strong>Sur Android (Chrome) :</strong> ouvrez le menu ⋮ en haut à droite puis appuyez sur « Ajouter à l’écran d’accueil ».
                </p>
                <p>
                  <strong>Sur iPhone / iPad (Safari) :</strong> appuyez sur l’icône Partager puis « Sur l’écran d’accueil ».
                </p>
              </div>
            )}

            {activeModal === 'feedback' && (
              <div>
                {feedbackSent ? (
                  <p className="rounded-[8px] bg-emerald-50 p-[12px] text-[14px] text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200">
                    Merci pour votre avis ! Votre message a bien été enregistré localement.
                  </p>
                ) : (
                  <form onSubmit={handleSubmitFeedback} className="space-y-[10px]">
                    <label htmlFor="retroweb-feedback" className="block text-[14px] font-medium">
                      Une idée pour la Phase 2 (MSN, Skyblog, AltaVista, Voila) ou un retour sur RétroWeb ?
                    </label>
                    <textarea
                      id="retroweb-feedback"
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      rows={4}
                      required
                      placeholder="Écrivez votre message ici..."
                      className="w-full rounded-[8px] border border-[#cbd5e1] bg-white p-[10px] text-[14px] text-[#0f172a] dark:border-[#475569] dark:bg-[#0f172a] dark:text-white"
                    />
                    <button
                      type="submit"
                      className="w-full cursor-pointer rounded-[8px] bg-[#3f51b5] px-[16px] py-[10px] text-[14px] font-bold text-white hover:bg-[#303f9f]"
                    >
                      Envoyer mon avis
                    </button>
                  </form>
                )}
              </div>
            )}

            {activeModal === 'language' && (
              <div className="space-y-[8px]">
                {[
                  { code: 'FR', label: 'Français (Archive francophone)' },
                  { code: 'EN', label: 'English (Interface étiquetée FR/EN)' },
                ].map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      setLanguage(opt.code);
                      try {
                        localStorage.setItem('retroweb_lang', opt.code);
                      } catch {
                        // ignore
                      }
                      setActiveModal(null);
                      showToast(`Langue sélectionnée : ${opt.code}`);
                    }}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-[8px] border px-[12px] py-[10px] text-[14px] font-medium ${
                      language === opt.code
                        ? 'border-[#3f51b5] bg-indigo-50 text-[#1e1b4b] dark:bg-indigo-950/60 dark:text-indigo-200'
                        : 'border-[#e2e8f0] dark:border-[#334155]'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className="font-bold">{opt.code}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="mt-[16px] flex justify-end">
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                className="cursor-pointer rounded-[8px] bg-[#182334] px-[16px] py-[8px] text-[14px] font-semibold text-white hover:bg-[#273852]"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
