import React, { useEffect, useImperativeHandle, useState } from 'react';
import { YOUTUBE_2005_VIDEOS, YOUTUBE_POPULAR_TAGS } from '../../data/youtubeData';
import { RetroNavigationState, YouTubeComment, YouTubeVideo } from '../../types/retro';
import { calculateAverageRating, extractYouTubeId } from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface YouTube2005ModuleProps {
  onNavChange: (state: RetroNavigationState) => void;
  isActive: boolean;
}

type YtTab = 'home' | 'videos' | 'channels' | 'community';

type YtView =
  | { type: 'tab'; tab: YtTab; tagFilter?: string; searchQuery?: string }
  | { type: 'watch'; video: YouTubeVideo };

const RetroThumbSvg: React.FC<{ video: YouTubeVideo; small?: boolean }> = ({ video, small = false }) => {
  const { bg, accent, label, motif } = video.thumbPalette;
  return (
    <div
      className={`relative overflow-hidden border border-[#666666] bg-[#111111] ${
        small ? 'h-[68px] w-[90px] shrink-0' : 'aspect-[4/3] w-full'
      }`}
    >
      <svg viewBox="0 0 160 120" className="h-full w-full" aria-hidden="true">
        <rect width="160" height="120" fill={bg} />
        {/* Vintage 2005 scanlines */}
        <line x1="0" y1="20" x2="160" y2="20" stroke="rgba(255,255,255,0.06)" strokeWidth="2" />
        <line x1="0" y1="45" x2="160" y2="45" stroke="rgba(255,255,255,0.06)" strokeWidth="2" />
        <line x1="0" y1="70" x2="160" y2="70" stroke="rgba(255,255,255,0.06)" strokeWidth="2" />
        <line x1="0" y1="95" x2="160" y2="95" stroke="rgba(255,255,255,0.06)" strokeWidth="2" />

        {/* Motif graphics */}
        {motif === 'zoo' && (
          <>
            <circle cx="52" cy="54" r="18" fill={accent} opacity="0.9" />
            <rect x="92" y="42" width="38" height="30" rx="8" fill="#777777" />
            <rect x="82" y="54" width="14" height="8" fill="#777777" />
          </>
        )}
        {motif === 'dance' && (
          <>
            <polygon points="80,8 40,112 120,112" fill={accent} opacity="0.22" />
            <circle cx="80" cy="36" r="10" fill="#FFFFFF" />
            <line x1="80" y1="46" x2="80" y2="78" stroke="#FFFFFF" strokeWidth="5" />
            <line x1="80" y1="54" x2="56" y2="42" stroke="#FFFFFF" strokeWidth="4" />
            <line x1="80" y1="54" x2="106" y2="66" stroke="#FFFFFF" strokeWidth="4" />
          </>
        )}
        {motif === 'cat' && (
          <>
            <rect x="26" y="72" width="108" height="24" fill="#FFFFFF" stroke="#000000" strokeWidth="2" />
            <rect x="38" y="72" width="8" height="14" fill="#000000" />
            <rect x="54" y="72" width="8" height="14" fill="#000000" />
            <rect x="78" y="72" width="8" height="14" fill="#000000" />
            <rect x="94" y="72" width="8" height="14" fill="#000000" />
            <circle cx="80" cy="48" r="18" fill={accent} />
            <polygon points="65,36 72,22 78,34" fill={accent} />
            <polygon points="95,36 88,22 82,34" fill={accent} />
          </>
        )}
        {motif === 'saber' && (
          <>
            <line x1="25" y1="95" x2="135" y2="25" stroke={accent} strokeWidth="8" />
            <line x1="25" y1="95" x2="135" y2="25" stroke="#FFFFFF" strokeWidth="3" />
          </>
        )}
        {(motif === 'numa' || motif === 'charlie' || motif === 'n64' || motif === 'chipmunk' || motif === 'rain' || motif === 'web') && (
          <>
            <rect x="20" y="18" width="120" height="72" fill="rgba(0,0,0,0.3)" stroke={accent} strokeWidth="2" />
            <polygon points="72,40 72,68 98,54" fill={accent} />
          </>
        )}

        {/* Camcorder REC / Label bar */}
        <rect x="0" y="98" width="160" height="22" fill="rgba(0,0,0,0.72)" />
        <text x="8" y="113" fill="#FFFFFF" fontFamily="Courier New, monospace" fontWeight="bold" fontSize="10">
          {label}
        </text>
      </svg>
      <span className="absolute right-[3px] bottom-[3px] bg-black/85 px-[4px] py-[1px] font-retro-mono text-[10px] font-bold text-white tabular-nums">
        {video.duration}
      </span>
    </div>
  );
};

const StaticStars: React.FC<{ rating: number }> = ({ rating }) => {
  const full = Math.round(rating);
  return (
    <span className="tracking-tight text-[#CC181E]" aria-label={`Note ${rating.toFixed(1)} sur 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n}>{n <= full ? '★' : '☆'}</span>
      ))}
    </span>
  );
};

export const YouTube2005Module = React.forwardRef<RetroModuleHandle, YouTube2005ModuleProps>(
  ({ onNavChange, isActive }, ref) => {
    const [history, setHistory] = useState<YtView[]>([{ type: 'tab', tab: 'home' }]);
    const [searchInput, setSearchInput] = useState('');
    const [embedFailed, setEmbedFailed] = useState(false);

    // Persisted 5-star ratings
    const [userRatings, setUserRatings] = useState<Record<string, number>>(() => {
      try {
        return JSON.parse(localStorage.getItem('retroweb_yt_ratings') || '{}');
      } catch {
        return {};
      }
    });

    // Persisted user comments
    const [customComments, setCustomComments] = useState<Record<string, YouTubeComment[]>>(() => {
      try {
        return JSON.parse(localStorage.getItem('retroweb_yt_comments') || '{}');
      } catch {
        return {};
      }
    });
    const [commentAuthor, setCommentAuthor] = useState('retro_fan2005');
    const [commentText, setCommentText] = useState('');

    const currentView = history[history.length - 1];

    const pushView = (v: YtView) => {
      setEmbedFailed(false);
      setHistory((prev) => [...prev, v]);
    };
    const goBack = () => {
      setEmbedFailed(false);
      setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    };
    const goHome = () => {
      setEmbedFailed(false);
      setSearchInput('');
      setHistory([{ type: 'tab', tab: 'home' }]);
    };

    useImperativeHandle(ref, () => ({ goBack, goHome }));

    useEffect(() => {
      if (!isActive) return;
      const canGoBack = history.length > 1;
      if (currentView.type === 'watch') {
        onNavChange({
          url: `http://www.youtube.com/watch?v=${currentView.video.youtubeId}`,
          waybackUrl: 'https://web.archive.org/web/20051215/http://www.youtube.com/',
          canGoBack,
        });
      } else {
        const suffix =
          currentView.tab === 'home'
            ? ''
            : currentView.tab === 'videos'
              ? 'browse?s=mp'
              : currentView.tab === 'channels'
                ? 'channels'
                : 'community';
        const q = currentView.searchQuery
          ? `results?search_query=${encodeURIComponent(currentView.searchQuery)}`
          : currentView.tagFilter
            ? `results?tag=${encodeURIComponent(currentView.tagFilter)}`
            : suffix;
        onNavChange({
          url: `http://www.youtube.com/${q}`,
          waybackUrl: 'https://web.archive.org/web/20051215/http://www.youtube.com/',
          canGoBack,
        });
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isActive, history]);

    const handleSearchOrUrl = (e: React.FormEvent) => {
      e.preventDefault();
      const raw = searchInput.trim();
      if (!raw) {
        pushView({ type: 'tab', tab: 'videos' });
        return;
      }

      // Check if user pasted a real YouTube URL or 11-char ID -> Watch in 2005 mode!
      const extractedId = extractYouTubeId(raw);
      if (extractedId) {
        const existing = YOUTUBE_2005_VIDEOS.find((v) => v.youtubeId === extractedId);
        if (existing) {
          pushView({ type: 'watch', video: existing });
          return;
        }
        const customVideo: YouTubeVideo = {
          id: `custom-${extractedId}`,
          youtubeId: extractedId,
          title: `Vidéo YouTube (${extractedId}) — Mode Rétro 2005`,
          author: 'youtube_user',
          added: 'December 15, 2005',
          duration: 'LIVE',
          views: 1337,
          baseRating: 4.5,
          baseRatingsCount: 12,
          category: 'Custom URL',
          tags: ['2005', 'custom', 'retro'],
          description: `Vidéo chargée directement dans le lecteur Flash YouTube 2005 via l’identifiant ${extractedId}.`,
          thumbPalette: {
            bg: '#1f2937',
            accent: '#cc181e',
            label: 'CUSTOM 2005',
            motif: 'web',
          },
          comments: [
            {
              id: `c-custom-${extractedId}`,
              author: 'time_traveler05',
              timeAgo: 'Just now',
              text: 'Whoa, watching this video in the 2005 YouTube player feels awesome!! 5 stars!',
            },
          ],
        };
        pushView({ type: 'watch', video: customVideo });
        return;
      }

      pushView({ type: 'tab', tab: 'videos', searchQuery: raw });
    };

    const handleRate = (videoId: string, stars: number) => {
      setUserRatings((prev) => {
        const next = { ...prev, [videoId]: stars };
        try {
          localStorage.setItem('retroweb_yt_ratings', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    };

    const handlePostComment = (e: React.FormEvent, videoId: string) => {
      e.preventDefault();
      if (!commentText.trim()) return;
      const newComment: YouTubeComment = {
        id: `uc-${Date.now()}`,
        author: commentAuthor.trim() || 'retro_fan2005',
        timeAgo: 'Just now',
        text: commentText.trim(),
      };
      setCustomComments((prev) => {
        const next = { ...prev, [videoId]: [newComment, ...(prev[videoId] || [])] };
        try {
          localStorage.setItem('retroweb_yt_comments', JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      setCommentText('');
    };

    const activeTabName: YtTab = currentView.type === 'tab' ? currentView.tab : 'videos';

    return (
      <div className="min-h-[calc(100vh-190px)] bg-[#FFFFFF] px-[8px] py-[10px] font-retro-sans text-[#000000] dark:bg-slate-900 dark:text-slate-100 sm:px-[14px]">
        <div className="mx-auto max-w-[980px]">
          {/* YOUTUBE 2005-2006 CLASSIC HEADER */}
          <div className="border-b border-[#CCCCCC] pb-[10px] dark:border-slate-700">
            <div className="flex flex-col items-start justify-between gap-[10px] sm:flex-row sm:items-center">
              {/* Classic You[Tube] Logo + Broadcast Yourself */}
              <button
                type="button"
                onClick={goHome}
                className="flex cursor-pointer flex-col items-start bg-transparent p-0 text-left"
              >
                <div className="flex items-center text-[28px] font-bold tracking-tight leading-none">
                  <span className="text-[#222222] dark:text-white">You</span>
                  <span className="ml-[2px] rounded-[7px] bg-[#CC181E] px-[6px] py-[2px] text-[#FFFFFF]">
                    Tube
                  </span>
                </div>
                <span className="mt-[2px] text-[11px] font-bold text-[#666666] dark:text-slate-400">
                  Broadcast Yourself™
                </span>
              </button>

              {/* Search Bar + Watch any YouTube URL in 2005 */}
              <form onSubmit={handleSearchOrUrl} className="flex w-full flex-col gap-[4px] sm:w-auto sm:min-w-[380px]">
                <div className="flex gap-[5px]">
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Rechercher ou coller un lien/ID YouTube..."
                    aria-label="Rechercher une vidéo ou coller un lien YouTube"
                    className="win98-inset min-w-0 flex-1 px-[8px] py-[5px] text-[14px] text-[#000000]"
                  />
                  <button type="submit" className="win98-btn px-[12px] py-[5px] text-[13px] font-bold">
                    Search
                  </button>
                </div>
                <span className="text-[11px] text-[#666666] dark:text-slate-400">
                  Astuce : collez n’importe quelle URL YouTube pour la regarder en mode 2005 !
                </span>
              </form>
            </div>

            {/* Authentic 2005 Light Blue-Gray Tabs */}
            <div className="mt-[10px] flex flex-wrap gap-[4px] border-b border-[#99B3D6]">
              {(
                [
                  { id: 'home', label: 'Home' },
                  { id: 'videos', label: 'Videos' },
                  { id: 'channels', label: 'Channels' },
                  { id: 'community', label: 'Community' },
                ] as const
              ).map((t) => {
                const isSelected = currentView.type === 'tab' && activeTabName === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => pushView({ type: 'tab', tab: t.id })}
                    className={`cursor-pointer rounded-t-[4px] border border-b-0 px-[14px] py-[6px] text-[13px] font-bold ${
                      isSelected
                        ? 'border-[#99B3D6] bg-[#FFFFFF] text-[#003399] dark:bg-slate-800 dark:text-blue-300'
                        : 'border-[#B8CCE4] bg-[#DCE6F4] text-[#0033CC] hover:bg-[#EBF2FA] dark:border-slate-700 dark:bg-slate-800/60 dark:text-slate-200'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* WATCH PAGE (2005-2006) */}
          {currentView.type === 'watch' && (
            (() => {
              const video = currentView.video;
              const userRating = userRatings[video.id] || null;
              const stats = calculateAverageRating(video.baseRating, video.baseRatingsCount, userRating);
              const allComments = [...(customComments[video.id] || []), ...video.comments];
              const related = YOUTUBE_2005_VIDEOS.filter((v) => v.id !== video.id).slice(0, 6);

              return (
                <div className="mt-[14px] grid grid-cols-1 gap-[16px] lg:grid-cols-[1fr_300px]">
                  {/* Left Main Video Column */}
                  <div className="min-w-0">
                    <h1 className="mb-[8px] text-[20px] font-bold text-[#222222] dark:text-white">
                      {video.title}
                    </h1>

                    {/* Classic 2005 Flash Player Beveled Frame */}
                    <div className="border-2 border-[#888888] bg-[#C0C0C0] p-[4px]">
                      <div className="relative aspect-[4/3] w-full bg-[#000000]">
                        {!embedFailed ? (
                          <iframe
                            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?rel=0`}
                            title={video.title}
                            className="h-full w-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                            onError={() => setEmbedFailed(true)}
                          />
                        ) : (
                          <div className="flex h-full flex-col items-center justify-center gap-[10px] p-[16px] text-center text-white">
                            <div className="text-[15px] font-bold">
                              Cette vidéo ne peut pas être lue en mode intégré ici.
                            </div>
                            <a
                              href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="win98-btn px-[12px] py-[6px] text-[13px] font-bold text-[#000080] no-underline"
                            >
                              Ouvrir directement sur YouTube ↗
                            </a>
                          </div>
                        )}
                      </div>

                      {/* Authentic 2005 Flash Player Control Bar Strip */}
                      <div className="mt-[4px] flex flex-wrap items-center justify-between gap-[6px] border border-[#808080] bg-[#DFDFDF] px-[8px] py-[4px] font-retro-mono text-[11px] text-[#222222]">
                        <div className="flex items-center gap-[6px]">
                          <span className="border border-[#666666] bg-[#C0C0C0] px-[5px] py-[1px] font-bold">
                            ► Flash Player 8
                          </span>
                          <span>Duration: {video.duration}</span>
                        </div>
                        <a
                          href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="retro-link font-retro-sans text-[11px] font-bold"
                        >
                          Si l’intégration est bloquée : voir sur YouTube ↗
                        </a>
                      </div>
                    </div>

                    {/* Interactive 5-Star Rating + Views Bar */}
                    <div className="mt-[10px] flex flex-wrap items-center justify-between gap-[10px] border border-[#CCCCCC] bg-[#EEEFF7] p-[10px] text-[#000000] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                      <div>
                        <div className="text-[12px] font-bold">Rate this video (5 stars):</div>
                        <div className="mt-[3px] flex items-center gap-[3px]">
                          {[1, 2, 3, 4, 5].map((star) => {
                            const activeStar = star <= (userRating || Math.round(stats.average));
                            return (
                              <button
                                key={star}
                                type="button"
                                onClick={() => handleRate(video.id, star)}
                                aria-label={`Noter ${star} étoile${star > 1 ? 's' : ''} sur 5`}
                                className="cursor-pointer bg-transparent px-[2px] text-[22px] leading-none transition-transform hover:scale-110"
                                style={{ color: activeStar ? '#CC181E' : '#999999' }}
                              >
                                {activeStar ? '★' : '☆'}
                              </button>
                            );
                          })}
                          <span className="ml-[6px] text-[12px] tabular-nums">
                            <strong>{stats.average.toFixed(2)}</strong> / 5 ({stats.totalRatings.toLocaleString('fr-FR')} ratings)
                          </span>
                        </div>
                        {userRating && (
                          <div className="mt-[2px] text-[11px] font-bold text-[#006600] dark:text-emerald-400">
                            Thanks for rating! Votre note ({userRating}/5) est enregistrée.
                          </div>
                        )}
                      </div>

                      <div className="text-right text-[13px] tabular-nums">
                        <div>
                          Views: <strong>{video.views.toLocaleString('fr-FR')}</strong>
                        </div>
                        <div className="text-[11px] text-[#555555] dark:text-slate-400">
                          Comments: {allComments.length}
                        </div>
                      </div>
                    </div>

                    {/* Video Metadata Box (#EEEFF7) */}
                    <div className="mt-[10px] border border-[#CCCCCC] bg-[#FFFFFF] p-[10px] text-[13px] dark:border-slate-700 dark:bg-slate-800/60">
                      <div className="flex flex-wrap gap-x-[16px] gap-y-[4px] border-b border-[#E5E5E5] pb-[6px] text-[12px] dark:border-slate-700">
                        <span>
                          <strong>Added:</strong> {video.added}
                        </span>
                        <span>
                          <strong>From:</strong>{' '}
                          <span className="font-bold text-[#0033CC] dark:text-blue-300">{video.author}</span>
                        </span>
                        <span>
                          <strong>Category:</strong> {video.category}
                        </span>
                      </div>
                      <p className="mt-[8px] leading-relaxed">{video.description}</p>
                      <div className="mt-[8px] flex flex-wrap items-center gap-[6px] text-[12px]">
                        <strong>Tags:</strong>
                        {video.tags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => pushView({ type: 'tab', tab: 'videos', tagFilter: tag })}
                            className="retro-link dark:text-blue-300"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Comments & Responses (2005-2006) */}
                    <div className="mt-[14px] border border-[#CCCCCC] bg-[#FFFFFF] p-[12px] dark:border-slate-700 dark:bg-slate-800/60">
                      <h2 className="mb-[10px] border-b border-[#CCCCCC] pb-[5px] text-[15px] font-bold">
                        Comments &amp; Responses ({allComments.length})
                      </h2>

                      <form
                        onSubmit={(e) => handlePostComment(e, video.id)}
                        className="mb-[14px] space-y-[8px] border border-[#CCCCCC] bg-[#EEEFF7] p-[10px] text-[#000000] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                      >
                        <div className="text-[12px] font-bold">Post a Comment:</div>
                        <input
                          type="text"
                          value={commentAuthor}
                          onChange={(e) => setCommentAuthor(e.target.value)}
                          placeholder="Votre pseudo YouTube"
                          aria-label="Votre pseudo pour commenter"
                          className="win98-inset w-full max-w-[240px] px-[8px] py-[5px] text-[14px] text-[#000000]"
                        />
                        <textarea
                          rows={3}
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder="Écrivez votre commentaire style 2005..."
                          aria-label="Votre commentaire vidéo"
                          className="win98-inset w-full px-[8px] py-[5px] text-[14px] text-[#000000]"
                        />
                        <button type="submit" className="win98-btn px-[12px] py-[5px] text-[12px] font-bold">
                          Post Comment
                        </button>
                      </form>

                      <div className="space-y-[10px]">
                        {allComments.map((c) => (
                          <div
                            key={c.id}
                            className="border-b border-[#E5E5E5] pb-[8px] text-[13px] dark:border-slate-700"
                          >
                            <div className="text-[12px]">
                              <strong className="text-[#0033CC] dark:text-blue-300">{c.author}</strong>{' '}
                              <span className="text-[#666666] dark:text-slate-400">({c.timeAgo})</span>
                            </div>
                            <p className="mt-[3px]">{c.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Related Videos */}
                  <aside className="border border-[#CCCCCC] bg-[#EEEFF7] p-[10px] dark:border-slate-700 dark:bg-slate-800">
                    <h2 className="mb-[8px] border-b border-[#CCCCCC] pb-[4px] text-[14px] font-bold text-[#003399] dark:text-blue-300">
                      Related Videos
                    </h2>
                    <div className="space-y-[10px]">
                      {related.map((rv) => (
                        <div key={rv.id} className="flex gap-[8px]">
                          <button
                            type="button"
                            onClick={() => pushView({ type: 'watch', video: rv })}
                            className="cursor-pointer bg-transparent p-0"
                            aria-label={`Regarder ${rv.title}`}
                          >
                            <RetroThumbSvg video={rv} small />
                          </button>
                          <div className="min-w-0 flex-1 text-[12px]">
                            <button
                              type="button"
                              onClick={() => pushView({ type: 'watch', video: rv })}
                              className="retro-link text-left font-bold leading-snug dark:text-blue-300"
                            >
                              {rv.title}
                            </button>
                            <div className="mt-[2px] text-[11px] text-[#555555] dark:text-slate-400">
                              From: {rv.author}
                            </div>
                            <div className="text-[11px] text-[#555555] tabular-nums dark:text-slate-400">
                              Views: {rv.views.toLocaleString('fr-FR')}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </aside>
                </div>
              );
            })()
          )}

          {/* HOME / VIDEOS CATALOG VIEW */}
          {currentView.type === 'tab' && (currentView.tab === 'home' || currentView.tab === 'videos') && (
            (() => {
              const filtered = YOUTUBE_2005_VIDEOS.filter((v) => {
                if (currentView.tagFilter && !v.tags.includes(currentView.tagFilter)) return false;
                if (currentView.searchQuery) {
                  const q = currentView.searchQuery.toLowerCase();
                  return (
                    v.title.toLowerCase().includes(q) ||
                    v.author.toLowerCase().includes(q) ||
                    v.tags.some((t) => t.toLowerCase().includes(q)) ||
                    v.description.toLowerCase().includes(q)
                  );
                }
                return true;
              });

              return (
                <div className="mt-[12px] grid grid-cols-1 gap-[14px] lg:grid-cols-[1fr_240px]">
                  <div>
                    <div className="mb-[10px] flex flex-wrap items-center justify-between gap-[6px] border border-[#CCCCCC] bg-[#EEEFF7] px-[10px] py-[6px] dark:border-slate-700 dark:bg-slate-800">
                      <h1 className="text-[15px] font-bold text-[#003399] dark:text-blue-300">
                        {currentView.tagFilter
                          ? `Videos tagged « ${currentView.tagFilter} »`
                          : currentView.searchQuery
                            ? `Search results for « ${currentView.searchQuery} »`
                            : 'Featured Videos (2005-2007 Classics)'}
                      </h1>
                      {(currentView.tagFilter || currentView.searchQuery) && (
                        <button
                          type="button"
                          onClick={goHome}
                          className="retro-link text-[12px] font-bold dark:text-blue-300"
                        >
                          Show all videos
                        </button>
                      )}
                    </div>

                    {filtered.length === 0 ? (
                      <div className="border border-[#CCCCCC] p-[16px] text-[13px]">
                        Aucune vidéo trouvée dans le catalogue 2005. Essayez de coller directement un lien YouTube complet
                        dans la barre de recherche ci-dessus !
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2 md:grid-cols-3">
                        {filtered.map((video) => {
                          const stats = calculateAverageRating(
                            video.baseRating,
                            video.baseRatingsCount,
                            userRatings[video.id] || null
                          );
                          return (
                            <article
                              key={video.id}
                              className="border border-[#CCCCCC] bg-[#FFFFFF] p-[8px] dark:border-slate-700 dark:bg-slate-800/70"
                            >
                              <button
                                type="button"
                                onClick={() => pushView({ type: 'watch', video })}
                                className="block w-full cursor-pointer bg-transparent p-0"
                                aria-label={`Lire la vidéo ${video.title}`}
                              >
                                <RetroThumbSvg video={video} />
                              </button>
                              <h2 className="mt-[6px] text-[13px] font-bold leading-snug">
                                <button
                                  type="button"
                                  onClick={() => pushView({ type: 'watch', video })}
                                  className="retro-link text-left dark:text-blue-300"
                                >
                                  {video.title}
                                </button>
                              </h2>
                              <div className="mt-[4px] space-y-[1px] text-[11px] text-[#555555] dark:text-slate-300">
                                <div>
                                  Added: <span>{video.added}</span>
                                </div>
                                <div>
                                  From: <strong className="text-[#0033CC] dark:text-blue-300">{video.author}</strong>
                                </div>
                                <div className="tabular-nums">
                                  Views: {video.views.toLocaleString('fr-FR')}
                                </div>
                                <div className="flex items-center gap-[4px]">
                                  <StaticStars rating={stats.average} />
                                  <span className="tabular-nums">({stats.totalRatings})</span>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Right Sidebar: Tags Cloud + 2005 Box */}
                  <aside className="space-y-[12px]">
                    <div className="border border-[#CCCCCC] bg-[#EEEFF7] p-[10px] dark:border-slate-700 dark:bg-slate-800">
                      <h2 className="mb-[6px] border-b border-[#CCCCCC] pb-[4px] text-[13px] font-bold">
                        Popular Tags (2005)
                      </h2>
                      <div className="flex flex-wrap gap-x-[8px] gap-y-[5px] text-[12px]">
                        {YOUTUBE_POPULAR_TAGS.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => pushView({ type: 'tab', tab: 'videos', tagFilter: tag })}
                            className="retro-link dark:text-blue-300"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="border border-[#CCCCCC] bg-[#FFFCE6] p-[10px] text-[12px] text-[#000000]">
                      <div className="font-bold text-[#CC181E]">Regarder n’importe quelle vidéo en 2005</div>
                      <p className="mt-[4px]">
                        Collez un lien <code>youtube.com/watch?v=...</code> ou <code>youtu.be/...</code> dans la barre
                        Search pour la visionner dans ce lecteur rétro 2005 !
                      </p>
                    </div>
                  </aside>
                </div>
              );
            })()
          )}

          {/* CHANNELS TAB */}
          {currentView.type === 'tab' && currentView.tab === 'channels' && (
            <div className="mt-[12px] border border-[#CCCCCC] p-[12px] dark:border-slate-700">
              <h2 className="mb-[10px] text-[16px] font-bold text-[#003399] dark:text-blue-300">
                Top Channels — December 2005
              </h2>
              <div className="grid grid-cols-1 gap-[10px] sm:grid-cols-2 md:grid-cols-3">
                {YOUTUBE_2005_VIDEOS.slice(0, 6).map((v) => (
                  <div key={v.id} className="border border-[#CCCCCC] bg-[#EEEFF7] p-[10px] dark:border-slate-700 dark:bg-slate-800">
                    <div className="font-bold text-[#0033CC] dark:text-blue-300">{v.author}</div>
                    <div className="text-[12px] text-[#555555] dark:text-slate-300">Category: {v.category}</div>
                    <button
                      type="button"
                      onClick={() => pushView({ type: 'watch', video: v })}
                      className="retro-link mt-[6px] block text-left text-[12px] dark:text-blue-300"
                    >
                      Watch « {v.title} » »
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* COMMUNITY TAB */}
          {currentView.type === 'tab' && currentView.tab === 'community' && (
            <div className="mt-[12px] border border-[#CCCCCC] bg-[#EEEFF7] p-[14px] text-[13px] dark:border-slate-700 dark:bg-slate-800">
              <h2 className="mb-[6px] text-[16px] font-bold text-[#003399] dark:text-blue-300">
                YouTube Community (2005-2006)
              </h2>
              <p className="mb-[10px]">
                Bienvenue sur YouTube Beta ! En 2005, les vidéos sont encodées en Flash Video (.flv 320x240), limitées à 10
                minutes, notées sur 5 étoiles rouges et partagées sur les blogs et forums.
              </p>
              <button
                type="button"
                onClick={() => pushView({ type: 'watch', video: YOUTUBE_2005_VIDEOS[0] })}
                className="win98-btn px-[12px] py-[6px] text-[12px] font-bold"
              >
                Regarder la toute première vidéo : Me at the zoo »
              </button>
            </div>
          )}

          {/* Classic 2005 Footer */}
          <footer className="mt-[22px] border-t border-[#CCCCCC] pt-[10px] text-center text-[11px] text-[#666666] dark:border-slate-700 dark:text-slate-400">
            Copyright © 2005-2006 YouTube, Inc. — San Mateo, CA — Flash Player 8 • 5-Star Rating Era
          </footer>
        </div>
      </div>
    );
  }
);

YouTube2005Module.displayName = 'YouTube2005Module';
