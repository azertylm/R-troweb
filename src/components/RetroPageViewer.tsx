import React, { useState } from 'react';
import { RetroPage } from '../types/retro';

interface RetroPageViewerProps {
  page: RetroPage;
  onNavigateSlug: (slug: string) => void;
  onBackToOrigin: () => void;
  originLabel: string;
}

export const RetroPageViewer: React.FC<RetroPageViewerProps> = ({
  page,
  onNavigateSlug,
  onBackToOrigin,
  originLabel,
}) => {
  const [guestbookSigned, setGuestbookSigned] = useState(false);
  const [guestName, setGuestName] = useState('');
  const [guestMsg, setGuestMsg] = useState('');
  const [entries, setEntries] = useState<{ name: string; msg: string; date: string }[]>([
    { name: 'Seb_du_59', msg: 'Super site !! Je l’ai mis dans mes favoris Netscape !', date: '12/11/1999' },
    { name: 'Celine75', msg: 'Merci pour les infos, trop bien fait en HTML :)', date: '18/11/1999' },
  ]);

  const isDarkRetro = page.theme.bg === '#191D24' || page.theme.bg === '#06112A' || page.theme.bg === '#1E1B18' || page.theme.bg === '#000000';
  const bodyTextColor = isDarkRetro ? '#F0F4F8' : '#111111';
  const linkColorClass = isDarkRetro ? 'text-[#66CCFF] underline hover:text-[#FFFF00]' : 'retro-link';

  const handleSignGuestbook = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestMsg.trim()) return;
    setEntries((prev) => [
      { name: guestName.trim(), msg: guestMsg.trim(), date: '28/11/1999' },
      ...prev,
    ]);
    setGuestName('');
    setGuestMsg('');
    setGuestbookSigned(true);
  };

  return (
    <div
      className="mx-auto my-[10px] max-w-[960px] border-2 border-[#000000] font-retro-sans shadow-none"
      style={{ backgroundColor: page.theme.bg, color: bodyTextColor }}
    >
      {/* Top 90s Banner */}
      <div
        className="border-b-2 border-[#000000] px-[12px] py-[10px]"
        style={{ backgroundColor: page.theme.headerBg, color: page.theme.headerText }}
      >
        <div className="flex flex-wrap items-center justify-between gap-[8px]">
          <div>
            <div className="font-retro-serif text-[20px] font-bold sm:text-[24px]">{page.title}</div>
            <div className="font-retro-mono text-[12px] opacity-90">
              {page.url} — Mise à jour : {page.date}
            </div>
          </div>
          <button
            type="button"
            onClick={onBackToOrigin}
            className="win98-btn px-[10px] py-[5px] text-[12px] font-bold"
          >
            ← Retour {originLabel}
          </button>
        </div>
      </div>

      {/* Authentic 90s Marquee Ticker */}
      <div className="overflow-hidden border-b border-[#000000] bg-[#FFFF99] py-[4px] font-retro-mono text-[13px] font-bold text-[#990000]">
        <div className="retro-marquee-track px-[12px]">{page.marqueeText}</div>
      </div>

      {/* Classic 2-column HTML Table Layout (stacks cleanly on mobile < 768px) */}
      <div className="flex flex-col md:flex-row">
        {/* Left Navigation Frame */}
        <aside
          className="w-full shrink-0 border-b border-[#808080] p-[12px] md:w-[210px] md:border-r md:border-b-0"
          style={{ backgroundColor: page.theme.sidebarBg, color: isDarkRetro ? '#E2E8F0' : '#111111' }}
        >
          <div
            className="mb-[8px] border-b border-[#808080] pb-[4px] font-retro-verdana text-[12px] font-bold uppercase"
            style={{ color: isDarkRetro ? '#FFCC00' : page.theme.accent }}
          >
            Menu du site
          </div>
          <ul className="space-y-[6px] text-[13px]">
            <li>
              <button type="button" onClick={onBackToOrigin} className={`${linkColorClass} text-left`}>
                » Retour à {originLabel}
              </button>
            </li>
            {page.sidebarLinks.map((lnk, idx) => (
              <li key={idx}>
                {lnk.targetSlug ? (
                  <button
                    type="button"
                    onClick={() => onNavigateSlug(lnk.targetSlug!)}
                    className={`${linkColorClass} text-left`}
                  >
                    » {lnk.label}
                  </button>
                ) : (
                  <span className="opacity-80">• {lnk.label}</span>
                )}
              </li>
            ))}
          </ul>

          {/* Classic Hit Counter */}
          <div className="mt-[16px] border border-[#808080] bg-[#000000] p-[6px] text-center">
            <div className="font-retro-verdana text-[10px] text-[#CCCCCC]">VISITEURS DEPUIS 1998</div>
            <div className="mt-[2px] font-retro-mono text-[16px] font-bold tracking-[0.18em] text-[#00FF00] tabular-nums">
              {String(page.hitCounter + entries.length).padStart(7, '0')}
            </div>
          </div>

          {/* 800x600 / 56k Badge */}
          <div className="mt-[10px] border border-[#808080] bg-[#C0C0C0] p-[6px] text-center font-retro-verdana text-[11px] font-bold text-[#000000]">
            {page.badgeText}
          </div>
        </aside>

        {/* Main Retro Content */}
        <div className="min-w-0 flex-1 p-[14px] sm:p-[18px]">
          {page.sections.map((section, idx) => (
            <section
              key={idx}
              className="mb-[18px] border border-[#999999] p-[12px]"
              style={{ backgroundColor: isDarkRetro ? 'rgba(255,255,255,0.05)' : '#FFFFFF' }}
            >
              <h2
                className="mb-[8px] border-b border-[#999999] pb-[4px] font-retro-serif text-[18px] font-bold"
                style={{ color: isDarkRetro ? '#FFCC00' : page.theme.accent }}
              >
                {section.heading}
              </h2>
              {section.paragraphs.map((p, pIdx) => (
                <p key={pIdx} className="mb-[8px] text-[14px] leading-relaxed">
                  {p}
                </p>
              ))}
              {section.bullets && (
                <ul className="my-[8px] list-disc space-y-[5px] pl-[20px] text-[14px]">
                  {section.bullets.map((b, bIdx) => (
                    <li key={bIdx}>{b}</li>
                  ))}
                </ul>
              )}
              {section.linkToSlug && (
                <div className="mt-[10px]">
                  <button
                    type="button"
                    onClick={() => onNavigateSlug(section.linkToSlug!.slug)}
                    className={`${linkColorClass} font-bold text-[14px]`}
                  >
                    {section.linkToSlug.label}
                  </button>
                </div>
              )}
            </section>
          ))}

          {/* Classic 90s Livre d'Or (Guestbook) */}
          <section
            className="border border-[#999999] p-[12px]"
            style={{ backgroundColor: isDarkRetro ? 'rgba(255,255,255,0.04)' : '#F9F9F9' }}
          >
            <h3 className="mb-[8px] font-retro-verdana text-[14px] font-bold">
              Livre d’Or des visiteurs ({entries.length})
            </h3>
            <form onSubmit={handleSignGuestbook} className="mb-[12px] flex flex-col gap-[6px] sm:flex-row">
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="Votre pseudo (ex. Lolo59)"
                aria-label="Votre pseudo pour le livre d'or"
                className="win98-inset px-[8px] py-[5px] text-[14px] text-[#000000] sm:w-[180px]"
              />
              <input
                type="text"
                value={guestMsg}
                onChange={(e) => setGuestMsg(e.target.value)}
                placeholder="Laissez un petit mot..."
                aria-label="Votre message pour le livre d'or"
                className="win98-inset flex-1 px-[8px] py-[5px] text-[14px] text-[#000000]"
              />
              <button type="submit" className="win98-btn px-[12px] py-[6px] text-[13px] font-bold">
                Signer
              </button>
            </form>
            {guestbookSigned && (
              <div className="mb-[8px] font-retro-verdana text-[12px] font-bold text-[#008000]">
                Merci d’avoir signé mon Livre d’Or !
              </div>
            )}
            <div className="space-y-[6px] text-[13px]">
              {entries.map((entry, idx) => (
                <div key={idx} className="border-t border-dashed border-[#999999] pt-[6px]">
                  <strong>{entry.name}</strong> <span className="opacity-75">({entry.date})</span> : {entry.msg}
                </div>
              ))}
            </div>
          </section>

          {/* 90s Footer */}
          <div className="mt-[14px] flex flex-wrap items-center justify-between gap-[8px] border-t border-[#999999] pt-[10px] font-retro-mono text-[12px]">
            <span>© 1999 Webmaster — Optimisé pour Netscape 4.0 &amp; IE 5 en 800x600</span>
            <a
              href={page.waybackUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={linkColorClass}
            >
              Voir l’archive sur web.archive.org ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
