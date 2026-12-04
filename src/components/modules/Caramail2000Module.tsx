import React, { useEffect, useImperativeHandle, useRef, useState } from 'react';
import {
  AMBIENT_CHAT_LINES,
  CARAMAIL_PSEUDO_SUGGESTIONS,
  CARAMAIL_ROOMS,
  CARAMAIL_USERS,
  INITIAL_CARAMAIL_EMAILS,
  INITIAL_ROOM_MESSAGES,
} from '../../data/caramailData';
import {
  CaramailDraft,
  CaramailEmail,
  ChatMessage,
  ChatUser,
  RetroNavigationState,
} from '../../types/retro';
import {
  generateCarachatReply,
  parseCarachatInput,
  tokenizeCarachatEmoticons,
} from '../../utils/retroLogic';
import { RetroModuleHandle } from './Google1998Module';

interface Caramail2000ModuleProps {
  onNavChange: (state: RetroNavigationState) => void;
  isActive: boolean;
}

type CaramailTab = 'carachat' | 'caramail' | 'communaute';

interface UserProfile {
  pseudo: string;
  age: string;
  dept: string;
  loggedIn: boolean;
}

const RetroSmileySvg: React.FC<{ code?: string; raw: string }> = ({ code, raw }) => {
  if (code === 'heart') {
    return (
      <span title={raw} className="inline-block align-middle text-[13px] text-[#E11D48]" aria-label="coeur">
        ♥
      </span>
    );
  }
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      className="mx-[1px] inline-block align-text-bottom"
      role="img"
      aria-label={`smiley ${raw}`}
    >
      <circle cx="8" cy="8" r="7" fill="#FFDD00" stroke="#664400" strokeWidth="1.2" />
      {/* Eyes */}
      {code === 'wink' ? (
        <>
          <circle cx="5.5" cy="6" r="1.1" fill="#000000" />
          <line x1="9.3" y1="6" x2="11.8" y2="6" stroke="#000000" strokeWidth="1.3" />
        </>
      ) : (
        <>
          <circle cx="5.5" cy="6" r="1.1" fill="#000000" />
          <circle cx="10.5" cy="6" r="1.1" fill="#000000" />
        </>
      )}
      {/* Mouth */}
      {code === 'sad' && <path d="M5 11.5 Q8 8.8 11 11.5" fill="none" stroke="#000000" strokeWidth="1.3" />}
      {code === 'surprised' && <circle cx="8" cy="10.8" r="1.7" fill="#000000" />}
      {code === 'grin' && (
        <path d="M4.5 9.2 Q8 13.5 11.5 9.2 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="1" />
      )}
      {code === 'tongue' && (
        <>
          <path d="M4.8 9.5 Q8 12.2 11.2 9.5" fill="none" stroke="#000000" strokeWidth="1.2" />
          <rect x="7" y="10.2" width="2.4" height="3" rx="1" fill="#FF3366" />
        </>
      )}
      {(code === 'smile' || code === 'wink' || !code) && (
        <path d="M4.8 9.5 Q8 12.5 11.2 9.5" fill="none" stroke="#000000" strokeWidth="1.3" />
      )}
    </svg>
  );
};

export const Caramail2000Module = React.forwardRef<RetroModuleHandle, Caramail2000ModuleProps>(
  ({ onNavChange, isActive }, ref) => {
    const [tabHistory, setTabHistory] = useState<CaramailTab[]>(['carachat']);
    const activeTab = tabHistory[tabHistory.length - 1];

    // Profile persisted in localStorage
    const [profile, setProfile] = useState<UserProfile>(() => {
      try {
        const raw = localStorage.getItem('retroweb_caramail_profile');
        if (raw) return JSON.parse(raw);
      } catch {
        // ignore
      }
      return { pseudo: 'Matrix_99', age: '20', dept: '59', loggedIn: false };
    });

    const [activeRoom, setActiveRoom] = useState<string>('#Accueil');
    const [mobileChatPane, setMobileChatPane] = useState<'salon' | 'users'>('salon');
    const [chatMessages, setChatMessages] = useState<Record<string, ChatMessage[]>>(() => {
      try {
        const raw = localStorage.getItem('retroweb_carachat_messages');
        if (raw) return JSON.parse(raw);
      } catch {
        // ignore
      }
      return INITIAL_ROOM_MESSAGES;
    });

    // Private messages (PV) state
    const [openPvs, setOpenPvs] = useState<string[]>([]);
    const [activePvUser, setActivePvUser] = useState<string | null>(null);
    const [pvMessages, setPvMessages] = useState<Record<string, ChatMessage[]>>(() => {
      try {
        const raw = localStorage.getItem('retroweb_carachat_pvs');
        if (raw) return JSON.parse(raw);
      } catch {
        // ignore
      }
      return {};
    });

    const [chatInput, setChatInput] = useState('');
    const [settingsOpen, setSettingsOpen] = useState(false);
    const [ambientEnabled, setAmbientEnabled] = useState(true);
    const [smileysEnabled, setSmileysEnabled] = useState(true);
    const [replySeed, setReplySeed] = useState(0);

    // Webmail state persisted in localStorage
    const [emails, setEmails] = useState<CaramailEmail[]>(() => {
      try {
        const raw = localStorage.getItem('retroweb_caramail_emails');
        if (raw) return JSON.parse(raw);
      } catch {
        // ignore
      }
      return INITIAL_CARAMAIL_EMAILS;
    });
    const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
    const [mailFolder, setMailFolder] = useState<'inbox' | 'compose' | 'drafts'>('inbox');
    const [composeTo, setComposeTo] = useState('');
    const [composeSubject, setComposeSubject] = useState('');
    const [composeBody, setComposeBody] = useState('');
    const [mailNotice, setMailNotice] = useState<string | null>(null);
    const [drafts, setDrafts] = useState<CaramailDraft[]>(() => {
      try {
        const raw = localStorage.getItem('retroweb_caramail_drafts');
        if (raw) return JSON.parse(raw);
      } catch {
        // ignore
      }
      return [];
    });

    const chatScrollRef = useRef<HTMLDivElement | null>(null);

    const switchTab = (tab: CaramailTab) => {
      if (tab === activeTab) return;
      setTabHistory((prev) => [...prev, tab]);
    };

    const goBack = () => {
      if (activeTab === 'caramail' && selectedEmailId) {
        setSelectedEmailId(null);
        return;
      }
      if (activeTab === 'carachat' && activePvUser) {
        setActivePvUser(null);
        return;
      }
      setTabHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    };

    const goHome = () => {
      setActivePvUser(null);
      setSelectedEmailId(null);
      setMailFolder('inbox');
      setTabHistory(['carachat']);
    };

    useImperativeHandle(ref, () => ({ goBack, goHome }));

    useEffect(() => {
      if (!isActive) return;
      const canGoBack =
        tabHistory.length > 1 ||
        (activeTab === 'caramail' && selectedEmailId !== null) ||
        (activeTab === 'carachat' && activePvUser !== null);
      let url = 'http://www.caramail.com/';
      if (activeTab === 'carachat') {
        url = activePvUser
          ? `http://www.caramail.com/carachat/pv/${encodeURIComponent(activePvUser)}`
          : `http://www.caramail.com/carachat/${activeRoom.replace('#', '')}`;
      } else if (activeTab === 'caramail') {
        url = selectedEmailId
          ? `http://www.caramail.com/mail/read.jsp?id=${selectedEmailId}`
          : `http://www.caramail.com/mail/${mailFolder}`;
      } else {
        url = 'http://www.caramail.com/communaute/';
      }
      onNavChange({
        url,
        waybackUrl: 'https://web.archive.org/web/20000511/http://www.caramail.com/',
        canGoBack,
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isActive, activeTab, activeRoom, activePvUser, selectedEmailId, mailFolder, tabHistory.length]);

    // Persist chat messages & emails & drafts
    useEffect(() => {
      try {
        localStorage.setItem('retroweb_carachat_messages', JSON.stringify(chatMessages));
      } catch {
        // ignore
      }
    }, [chatMessages]);

    useEffect(() => {
      try {
        localStorage.setItem('retroweb_carachat_pvs', JSON.stringify(pvMessages));
      } catch {
        // ignore
      }
    }, [pvMessages]);

    useEffect(() => {
      try {
        localStorage.setItem('retroweb_caramail_emails', JSON.stringify(emails));
      } catch {
        // ignore
      }
    }, [emails]);

    useEffect(() => {
      try {
        localStorage.setItem('retroweb_caramail_drafts', JSON.stringify(drafts));
      } catch {
        // ignore
      }
    }, [drafts]);

    // Auto-scroll chat feed
    useEffect(() => {
      if (chatScrollRef.current) {
        chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
      }
    }, [chatMessages, pvMessages, activeRoom, activePvUser]);

    // Autonomous ambient 1999 chatter when logged in
    useEffect(() => {
      if (!profile.loggedIn || !ambientEnabled) return;
      const timer = window.setInterval(() => {
        const now = new Date();
        const hh = String(now.getHours()).padStart(2, '0');
        const mm = String(now.getMinutes()).padStart(2, '0');
        const randomUser = CARAMAIL_USERS[Math.floor(Math.random() * CARAMAIL_USERS.length)];
        const randomLine = AMBIENT_CHAT_LINES[Math.floor(Math.random() * AMBIENT_CHAT_LINES.length)];
        setChatMessages((prev) => {
          const roomMsgs = prev[activeRoom] || [];
          const nextMsg: ChatMessage = {
            id: `amb-${Date.now()}`,
            time: `${hh}:${mm}`,
            sender: randomUser.pseudo,
            senderColor: randomUser.color,
            text: randomLine,
          };
          return { ...prev, [activeRoom]: [...roomMsgs.slice(-45), nextMsg] };
        });
      }, 24000);
      return () => window.clearInterval(timer);
    }, [profile.loggedIn, ambientEnabled, activeRoom]);

    const handleLogin = (e: React.FormEvent) => {
      e.preventDefault();
      const cleanedPseudo = profile.pseudo.trim() || 'Matrix_99';
      const nextProfile: UserProfile = {
        pseudo: cleanedPseudo,
        age: profile.age.trim() || '20',
        dept: profile.dept.trim() || '59',
        loggedIn: true,
      };
      setProfile(nextProfile);
      try {
        localStorage.setItem('retroweb_caramail_profile', JSON.stringify(nextProfile));
      } catch {
        // ignore
      }
      // System join message
      const now = new Date();
      const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setChatMessages((prev) => ({
        ...prev,
        [activeRoom]: [
          ...(prev[activeRoom] || []),
          {
            id: `join-${Date.now()}`,
            time,
            sender: 'Carabot',
            senderColor: '#FF6600',
            text: `${cleanedPseudo} (${nextProfile.age} ans, dept ${nextProfile.dept}) vient d’entrer sur ${activeRoom}.`,
            isSystem: true,
          },
        ],
      }));
    };

    const handleSendChat = (textToSend?: string) => {
      const raw = textToSend !== undefined ? textToSend : chatInput;
      const parsed = parseCarachatInput(raw, profile.pseudo, '#0000CC');
      if (!parsed) return;
      if (textToSend === undefined) setChatInput('');

      const nextSeed = replySeed + 1;
      setReplySeed(nextSeed);

      if (activePvUser) {
        // Private message mode
        setPvMessages((prev) => ({
          ...prev,
          [activePvUser]: [...(prev[activePvUser] || []), parsed],
        }));
        const targetUser = CARAMAIL_USERS.find((u) => u.pseudo === activePvUser);
        if (targetUser) {
          window.setTimeout(() => {
            const reply = generateCarachatReply(`PV avec ${targetUser.pseudo}`, parsed.text, profile.pseudo, [targetUser], nextSeed);
            const now = new Date();
            const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
            setPvMessages((prev) => ({
              ...prev,
              [activePvUser]: [
                ...(prev[activePvUser] || []),
                {
                  id: `pv-rep-${Date.now()}`,
                  time,
                  sender: reply.sender.pseudo,
                  senderColor: reply.sender.color,
                  text: reply.text,
                },
              ],
            }));
          }, 850);
        }
      } else {
        // Public room mode
        const roomTarget = activeRoom;
        setChatMessages((prev) => ({
          ...prev,
          [roomTarget]: [...(prev[roomTarget] || []), parsed],
        }));

        window.setTimeout(() => {
          const reply = generateCarachatReply(roomTarget, parsed.text, profile.pseudo, CARAMAIL_USERS, nextSeed);
          const now = new Date();
          const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
          setChatMessages((prev) => ({
            ...prev,
            [roomTarget]: [
              ...(prev[roomTarget] || []),
              {
                id: `rep-${Date.now()}`,
                time,
                sender: reply.sender.pseudo,
                senderColor: reply.sender.color,
                text: reply.text,
              },
            ],
          }));
        }, 850);
      }
    };

    const openPrivateChat = (user: ChatUser) => {
      if (!openPvs.includes(user.pseudo)) {
        setOpenPvs((prev) => [...prev, user.pseudo]);
      }
      setActivePvUser(user.pseudo);
      setMobileChatPane('salon');
      if (!pvMessages[user.pseudo]) {
        const now = new Date();
        const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        setPvMessages((prev) => ({
          ...prev,
          [user.pseudo]: [
            {
              id: `pv-init-${Date.now()}`,
              time,
              sender: user.pseudo,
              senderColor: user.color,
              text: `Coucou ${profile.pseudo} ! Tu viens en PV :) Moi c’est ${user.pseudo} (${user.age} ans, dept ${user.dept}).`,
            },
          ],
        }));
      }
    };

    const renderMessageText = (text: string) => {
      if (!smileysEnabled) return text;
      const parts = tokenizeCarachatEmoticons(text);
      return parts.map((part, i) =>
        part.type === 'smiley' ? (
          <RetroSmileySvg key={i} code={part.code} raw={part.value} />
        ) : (
          <React.Fragment key={i}>{part.value}</React.Fragment>
        )
      );
    };

    const handleReadEmail = (mail: CaramailEmail) => {
      setSelectedEmailId(mail.id);
      setEmails((prev) => prev.map((m) => (m.id === mail.id ? { ...m, read: true } : m)));
    };

    const handleDeleteEmail = (id: string) => {
      setEmails((prev) => prev.filter((m) => m.id !== id));
      if (selectedEmailId === id) setSelectedEmailId(null);
      setMailNotice('Message supprimé de la boîte de réception.');
    };

    const handleReplyEmail = (mail: CaramailEmail) => {
      setComposeTo(mail.fromEmail);
      setComposeSubject(mail.subject.startsWith('Re:') ? mail.subject : `Re: ${mail.subject}`);
      setComposeBody(`\n\n----- Message d'origine de ${mail.from} -----\n${mail.body}`);
      setSelectedEmailId(null);
      setMailFolder('compose');
      setMailNotice(null);
    };

    const handleSaveDraft = () => {
      const nextDraft: CaramailDraft = {
        id: `draft-${Date.now()}`,
        to: composeTo.trim() || '(sans destinataire)',
        subject: composeSubject.trim() || '(sans objet)',
        body: composeBody,
        savedAt: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      };
      setDrafts((prev) => [nextDraft, ...prev]);
      setMailNotice('Brouillon enregistré en localStorage !');
    };

    const handleSendMail = (e: React.FormEvent) => {
      e.preventDefault();
      if (!composeTo.trim() || !composeBody.trim()) return;
      setComposeTo('');
      setComposeSubject('');
      setComposeBody('');
      setMailFolder('inbox');
      setMailNotice('Message envoyé via smtp.caramail.com !');
    };

    const unreadCount = emails.filter((m) => !m.read).length;
    const currentMessages = activePvUser ? pvMessages[activePvUser] || [] : chatMessages[activeRoom] || [];
    const currentRoomMeta = CARAMAIL_ROOMS.find((r) => r.id === activeRoom) || CARAMAIL_ROOMS[0];

    return (
      <div className="min-h-[calc(100vh-190px)] bg-[#FFFDF5] px-[8px] py-[10px] font-retro-verdana text-[#000000] dark:bg-slate-900 dark:text-slate-100 sm:px-[14px]">
        <div className="mx-auto max-w-[1040px] border-2 border-[#FF6600] bg-[#FFFDF5] dark:border-orange-700 dark:bg-slate-900">
          {/* CARAMAIL 1999-2001 HEADER & TOP TABS */}
          <div className="border-b-2 border-[#CC4400] bg-[#FF6600] px-[10px] pt-[10px] text-[#FFFFFF]">
            <div className="flex flex-wrap items-center justify-between gap-[8px] pb-[8px]">
              <div className="flex items-center gap-[8px]">
                <div className="border-2 border-[#FFFFFF] bg-[#FFCC33] px-[8px] py-[2px] font-retro-sans text-[22px] font-black tracking-tight text-[#CC3300]">
                  Cara<span className="text-[#003399]">Mail</span>
                </div>
                <span className="hidden text-[12px] font-bold text-[#FFF5CC] sm:inline">
                  Le Webmail &amp; Chat francophone (1999-2001)
                </span>
              </div>

              <div className="flex items-center gap-[8px] text-[12px]">
                {profile.loggedIn && (
                  <span className="bg-[#CC4400] px-[8px] py-[3px] font-bold">
                    {profile.pseudo}@caramail.com
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setSettingsOpen((s) => !s)}
                  className="win98-btn px-[8px] py-[3px] text-[11px] font-bold"
                  aria-expanded={settingsOpen}
                >
                  Réglages
                </button>
              </div>
            </div>

            {/* Iconic Top Tabs: Caramail | Carachat | Communauté */}
            <div className="flex flex-wrap gap-[4px]">
              {(
                [
                  { id: 'caramail', label: `Caramail (${unreadCount})` },
                  { id: 'carachat', label: 'Carachat' },
                  { id: 'communaute', label: 'Communauté' },
                ] as const
              ).map((t) => {
                const selected = activeTab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => switchTab(t.id)}
                    className={`cursor-pointer border-t-2 border-r-2 border-l-2 px-[14px] py-[6px] text-[13px] font-bold ${
                      selected
                        ? 'border-[#FFFFFF] bg-[#FFCC33] text-[#000000]'
                        : 'border-[#CC4400] bg-[#FF8533] text-[#FFFFFF] hover:bg-[#FFA366]'
                    }`}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Discreet Réglages Drawer (100% autonomous local settings) */}
          {settingsOpen && (
            <div className="border-b-2 border-[#FF6600] bg-[#FFF2CC] p-[12px] text-[13px] text-[#000000] dark:bg-slate-800 dark:text-slate-100">
              <div className="flex flex-wrap items-center justify-between gap-[10px]">
                <div className="font-bold text-[#CC4400] dark:text-amber-300">
                  Réglages locaux Carachat (stockés uniquement en localStorage)
                </div>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(false)}
                  className="win98-btn px-[8px] py-[3px] text-[11px]"
                >
                  Fermer
                </button>
              </div>
              <div className="mt-[8px] flex flex-wrap gap-[14px]">
                <label className="flex cursor-pointer items-center gap-[5px]">
                  <input
                    type="checkbox"
                    checked={ambientEnabled}
                    onChange={(e) => setAmbientEnabled(e.target.checked)}
                  />
                  <span>Animation automatique des salons (style 1999)</span>
                </label>
                <label className="flex cursor-pointer items-center gap-[5px]">
                  <input
                    type="checkbox"
                    checked={smileysEnabled}
                    onChange={(e) => setSmileysEnabled(e.target.checked)}
                  />
                  <span>Convertir les émoticônes :) en smileys jaunes</span>
                </label>
                <button
                  type="button"
                  onClick={() => setProfile((p) => ({ ...p, loggedIn: false }))}
                  className="win98-btn px-[8px] py-[3px] text-[12px]"
                >
                  Changer de pseudo / département
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChatMessages(INITIAL_ROOM_MESSAGES);
                    setPvMessages({});
                    setEmails(INITIAL_CARAMAIL_EMAILS);
                    setSettingsOpen(false);
                  }}
                  className="win98-btn px-[8px] py-[3px] text-[12px]"
                >
                  Réinitialiser les salons &amp; mails
                </button>
              </div>
            </div>
          )}

          {/* TAB 1: CARACHAT */}
          {activeTab === 'carachat' && (
            <div className="p-[10px] sm:p-[12px]">
              {!profile.loggedIn ? (
                /* Quick Login Screen */
                <div className="mx-auto my-[14px] max-w-[520px] border-2 border-[#FF6600] bg-[#FFFFFF] p-[16px] dark:bg-slate-800">
                  <h2 className="border-b-2 border-[#FFCC33] pb-[6px] font-retro-sans text-[18px] font-bold text-[#CC3300] dark:text-amber-300">
                    Entrée rapide sur le Carachat (sans inscription)
                  </h2>
                  <p className="mt-[8px] text-[13px]">
                    Choisissez votre pseudo rétro, votre âge et votre département pour rejoindre les salons en direct !
                  </p>

                  <div className="mt-[10px] flex flex-wrap items-center gap-[6px] text-[12px]">
                    <span className="font-bold">Suggestions 1999 :</span>
                    {CARAMAIL_PSEUDO_SUGGESTIONS.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setProfile((p) => ({ ...p, pseudo: s }))}
                        className="win98-btn px-[8px] py-[3px] text-[12px]"
                      >
                        {s}
                      </button>
                    ))}
                  </div>

                  <form onSubmit={handleLogin} className="mt-[12px] space-y-[10px]">
                    <div>
                      <label htmlFor="cara-pseudo" className="block text-[13px] font-bold">
                        Votre Pseudo :
                      </label>
                      <input
                        id="cara-pseudo"
                        type="text"
                        required
                        maxLength={20}
                        value={profile.pseudo}
                        onChange={(e) => setProfile((p) => ({ ...p, pseudo: e.target.value }))}
                        className="win98-inset mt-[3px] w-full px-[8px] py-[6px] text-[15px] text-[#000000]"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-[10px]">
                      <div>
                        <label htmlFor="cara-age" className="block text-[13px] font-bold">
                          Âge :
                        </label>
                        <input
                          id="cara-age"
                          type="number"
                          min={12}
                          max={99}
                          value={profile.age}
                          onChange={(e) => setProfile((p) => ({ ...p, age: e.target.value }))}
                          className="win98-inset mt-[3px] w-full px-[8px] py-[6px] text-[15px] text-[#000000]"
                        />
                      </div>
                      <div>
                        <label htmlFor="cara-dept" className="block text-[13px] font-bold">
                          Département (ex. 59, 34, 75) :
                        </label>
                        <input
                          id="cara-dept"
                          type="text"
                          maxLength={4}
                          value={profile.dept}
                          onChange={(e) => setProfile((p) => ({ ...p, dept: e.target.value }))}
                          className="win98-inset mt-[3px] w-full px-[8px] py-[6px] text-[15px] text-[#000000]"
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      className="win98-btn min-h-[42px] w-full bg-[#FFCC33] py-[8px] text-[14px] font-bold text-[#000000]"
                    >
                      Entrer sur le Carachat »
                    </button>
                  </form>
                </div>
              ) : (
                /* Live Carachat Interface */
                <div>
                  {/* Rooms selector bar */}
                  <div className="mb-[8px] flex flex-wrap items-center gap-[5px] border border-[#FF9900] bg-[#FFF2CC] p-[6px] dark:border-slate-700 dark:bg-slate-800">
                    <span className="text-[12px] font-bold text-[#CC4400] dark:text-amber-300">Salons :</span>
                    {CARAMAIL_ROOMS.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        onClick={() => {
                          setActiveRoom(r.id);
                          setActivePvUser(null);
                          setMobileChatPane('salon');
                        }}
                        className={`cursor-pointer border px-[7px] py-[4px] text-[12px] ${
                          !activePvUser && activeRoom === r.id
                            ? 'border-[#CC4400] bg-[#FF6600] font-bold text-[#FFFFFF]'
                            : 'border-[#CCCCCC] bg-[#FFFFFF] text-[#0033CC] hover:bg-[#FFE6B3]'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>

                  {/* Open PV tabs bar */}
                  {openPvs.length > 0 && (
                    <div className="mb-[8px] flex flex-wrap items-center gap-[5px] text-[12px]">
                      <button
                        type="button"
                        onClick={() => setActivePvUser(null)}
                        className={`win98-btn px-[8px] py-[4px] font-bold ${
                          !activePvUser ? 'win98-btn-active text-[#CC3300]' : ''
                        }`}
                      >
                        Salon {activeRoom}
                      </button>
                      {openPvs.map((pvName) => (
                        <div key={pvName} className="inline-flex items-center">
                          <button
                            type="button"
                            onClick={() => setActivePvUser(pvName)}
                            className={`win98-btn px-[8px] py-[4px] font-bold ${
                              activePvUser === pvName ? 'win98-btn-active text-[#0033CC]' : ''
                            }`}
                          >
                            PV : {pvName}
                          </button>
                          <button
                            type="button"
                            aria-label={`Fermer le PV avec ${pvName}`}
                            onClick={() => {
                              setOpenPvs((prev) => prev.filter((n) => n !== pvName));
                              if (activePvUser === pvName) setActivePvUser(null);
                            }}
                            className="win98-btn px-[5px] py-[4px] text-[11px]"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Mobile quick toggle: Salon | Connectés (N) */}
                  <div className="mb-[8px] grid grid-cols-2 gap-[4px] md:hidden">
                    <button
                      type="button"
                      onClick={() => setMobileChatPane('salon')}
                      className={`win98-btn min-h-[38px] text-[13px] font-bold ${
                        mobileChatPane === 'salon' ? 'win98-btn-active text-[#CC3300]' : ''
                      }`}
                    >
                      {activePvUser ? `PV : ${activePvUser}` : `Salon (${activeRoom})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileChatPane('users')}
                      className={`win98-btn min-h-[38px] text-[13px] font-bold ${
                        mobileChatPane === 'users' ? 'win98-btn-active text-[#0033CC]' : ''
                      }`}
                    >
                      Connectés ({CARAMAIL_USERS.length + 1})
                    </button>
                  </div>

                  {/* Desktop Split: Chat Stream (left) + Connected Users (right) */}
                  <div className="grid grid-cols-1 gap-[8px] md:grid-cols-[1fr_220px]">
                    {/* Chat Feed + Input */}
                    <div className={mobileChatPane === 'users' ? 'hidden md:block' : 'block'}>
                      {/* Topic bar */}
                      <div className="border border-b-0 border-[#999999] bg-[#FFCC33] px-[8px] py-[4px] text-[12px] font-bold text-[#000000]">
                        {activePvUser
                          ? `Discussion privée (PV) avec ${activePvUser}`
                          : `${currentRoomMeta.label} — ${currentRoomMeta.topic}`}
                      </div>

                      {/* Messages container */}
                      <div
                        ref={chatScrollRef}
                        className="win98-inset h-[320px] overflow-y-auto p-[8px] font-retro-sans text-[13.5px] leading-relaxed text-[#000000] sm:h-[360px]"
                      >
                        {currentMessages.map((msg) => (
                          <div key={msg.id} className="mb-[5px] break-words">
                            <span className="font-retro-mono text-[11px] text-[#666666] tabular-nums">
                              [{msg.time}]
                            </span>{' '}
                            {msg.isSystem ? (
                              <span className="italic text-[#CC4400]">*** {msg.text}</span>
                            ) : msg.isAction ? (
                              <span className="italic" style={{ color: msg.senderColor }}>
                                * {msg.sender} {renderMessageText(msg.text)}
                              </span>
                            ) : (
                              <>
                                <strong style={{ color: msg.senderColor }}>&lt;{msg.sender}&gt;</strong>{' '}
                                <span>{renderMessageText(msg.text)}</span>
                              </>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Quick toolbar: ASV ? + retro smileys */}
                      <div className="mt-[6px] flex flex-wrap items-center gap-[5px]">
                        <button
                          type="button"
                          onClick={() => handleSendChat('ASV ? :)')}
                          className="win98-btn px-[9px] py-[4px] text-[12px] font-bold text-[#CC3300]"
                        >
                          ASV ?
                        </button>
                        {[':)', ';)', ':-D', ':-P', ':('].map((emo) => (
                          <button
                            key={emo}
                            type="button"
                            onClick={() => setChatInput((prev) => `${prev}${prev ? ' ' : ''}${emo}`)}
                            className="win98-btn px-[7px] py-[4px] text-[12px]"
                            aria-label={`Insérer smiley ${emo}`}
                          >
                            {emo}
                          </button>
                        ))}
                        <span className="text-[11px] text-[#555555] dark:text-slate-400">
                          Astuce : tapez <code>/me</code> pour une action
                        </span>
                      </div>

                      {/* Message form */}
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSendChat();
                        }}
                        className="mt-[6px] flex gap-[6px]"
                      >
                        <input
                          type="text"
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          placeholder={
                            activePvUser
                              ? `Message privé à ${activePvUser}...`
                              : `Écrire sur ${activeRoom}...`
                          }
                          aria-label="Votre message sur Carachat"
                          className="win98-inset min-w-0 flex-1 px-[8px] py-[7px] text-[15px] text-[#000000]"
                        />
                        <button
                          type="submit"
                          className="win98-btn min-h-[38px] px-[14px] text-[13px] font-bold"
                        >
                          Envoyer
                        </button>
                      </form>
                    </div>

                    {/* Connected Users List */}
                    <aside
                      className={`border border-[#999999] bg-[#FFF8E1] text-[#000000] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 ${
                        mobileChatPane === 'salon' ? 'hidden md:block' : 'block'
                      }`}
                    >
                      <div className="bg-[#FF9900] px-[8px] py-[4px] text-[12px] font-bold text-[#FFFFFF]">
                        Connectés ({CARAMAIL_USERS.length + 1})
                      </div>
                      <div className="p-[6px] text-[11px] text-[#555555] dark:text-slate-300">
                        Cliquez sur un pseudo pour ouvrir un PV :
                      </div>
                      <ul className="max-h-[340px] divide-y divide-[#F0DFB0] overflow-y-auto px-[6px] pb-[6px] text-[12.5px] dark:divide-slate-700">
                        <li className="py-[5px] font-bold text-[#0033CC] dark:text-blue-300">
                          ★ {profile.pseudo} ({profile.age}/{profile.dept})
                        </li>
                        {CARAMAIL_USERS.map((user) => (
                          <li key={user.pseudo} className="py-[4px]">
                            <button
                              type="button"
                              onClick={() => openPrivateChat(user)}
                              className="flex w-full cursor-pointer items-center justify-between text-left hover:underline"
                            >
                              <span className="font-bold" style={{ color: user.color }}>
                                {user.pseudo}
                              </span>
                              <span className="text-[11px] text-[#555555] dark:text-slate-400">
                                {user.age}/{user.gender}/{user.dept}
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    </aside>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: BOÎTE AUX LETTRES CARAMAIL */}
          {activeTab === 'caramail' && (
            <div className="p-[10px] sm:p-[14px]">
              <div className="mb-[10px] flex flex-wrap items-center justify-between gap-[8px] border-b border-[#FF9900] pb-[8px]">
                <div className="flex flex-wrap gap-[6px]">
                  <button
                    type="button"
                    onClick={() => {
                      setMailFolder('inbox');
                      setSelectedEmailId(null);
                    }}
                    className={`win98-btn px-[10px] py-[5px] text-[12px] font-bold ${
                      mailFolder === 'inbox' ? 'win98-btn-active text-[#CC3300]' : ''
                    }`}
                  >
                    Boîte de réception ({emails.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMailFolder('compose');
                      setSelectedEmailId(null);
                    }}
                    className={`win98-btn px-[10px] py-[5px] text-[12px] font-bold ${
                      mailFolder === 'compose' ? 'win98-btn-active text-[#CC3300]' : ''
                    }`}
                  >
                    Nouveau message
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMailFolder('drafts');
                      setSelectedEmailId(null);
                    }}
                    className={`win98-btn px-[10px] py-[5px] text-[12px] font-bold ${
                      mailFolder === 'drafts' ? 'win98-btn-active text-[#CC3300]' : ''
                    }`}
                  >
                    Brouillons ({drafts.length})
                  </button>
                </div>
                <div className="text-[11px] font-bold text-[#555555] dark:text-slate-300">
                  Espace utilisé : 430 Ko / 5 Mo (8 %)
                </div>
              </div>

              {mailNotice && (
                <div className="mb-[10px] border border-[#008000] bg-[#E8FFE8] px-[10px] py-[6px] text-[13px] font-bold text-[#006600]">
                  {mailNotice}
                </div>
              )}

              {mailFolder === 'inbox' && !selectedEmailId && (
                <div className="overflow-x-auto border border-[#999999]">
                  {emails.length === 0 ? (
                    <div className="p-[16px] text-center text-[13px]">
                      Votre boîte de réception est vide.
                    </div>
                  ) : (
                    <table className="w-full border-collapse text-left text-[13px]">
                      <thead>
                        <tr className="bg-[#FFCC33] text-[#000000]">
                          <th className="border-b border-[#999999] px-[8px] py-[6px]">Expéditeur</th>
                          <th className="border-b border-[#999999] px-[8px] py-[6px]">Objet</th>
                          <th className="hidden border-b border-[#999999] px-[8px] py-[6px] sm:table-cell">Date</th>
                          <th className="border-b border-[#999999] px-[8px] py-[6px]">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DDDDDD] bg-[#FFFFFF] text-[#000000] dark:divide-slate-700 dark:bg-slate-800 dark:text-slate-100">
                        {emails.map((mail) => (
                          <tr
                            key={mail.id}
                            className={!mail.read ? 'bg-[#FFF9E6] font-bold dark:bg-slate-700/60' : ''}
                          >
                            <td className="px-[8px] py-[8px]">{mail.from}</td>
                            <td className="px-[8px] py-[8px]">
                              <button
                                type="button"
                                onClick={() => handleReadEmail(mail)}
                                className="retro-link text-left dark:text-blue-300"
                              >
                                {mail.subject}
                              </button>
                              {mail.hasAttachment && (
                                <span className="ml-[5px] text-[11px] text-[#CC4400]">[PJ]</span>
                              )}
                            </td>
                            <td className="hidden whitespace-nowrap px-[8px] py-[8px] text-[12px] sm:table-cell">
                              {mail.date}
                            </td>
                            <td className="px-[8px] py-[8px]">
                              <button
                                type="button"
                                onClick={() => handleDeleteEmail(mail.id)}
                                aria-label={`Supprimer le mail ${mail.subject}`}
                                className="win98-btn px-[7px] py-[3px] text-[11px]"
                              >
                                Suppr.
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {mailFolder === 'inbox' && selectedEmailId && (
                (() => {
                  const mail = emails.find((m) => m.id === selectedEmailId);
                  if (!mail) return null;
                  return (
                    <div className="border border-[#999999] bg-[#FFFFFF] p-[12px] text-[#000000] dark:bg-slate-800 dark:text-slate-100">
                      <div className="mb-[10px] flex flex-wrap gap-[6px]">
                        <button
                          type="button"
                          onClick={() => setSelectedEmailId(null)}
                          className="win98-btn px-[10px] py-[5px] text-[12px] font-bold"
                        >
                          ← Liste des mails
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReplyEmail(mail)}
                          className="win98-btn px-[10px] py-[5px] text-[12px] font-bold text-[#0033CC]"
                        >
                          Répondre
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEmail(mail.id)}
                          className="win98-btn px-[10px] py-[5px] text-[12px]"
                        >
                          Supprimer
                        </button>
                      </div>
                      <div className="border border-[#CCCCCC] bg-[#FFF5D6] p-[8px] text-[13px] text-[#000000]">
                        <div>
                          <strong>De :</strong> {mail.from} &lt;{mail.fromEmail}&gt;
                        </div>
                        <div>
                          <strong>Objet :</strong> {mail.subject}
                        </div>
                        <div>
                          <strong>Date :</strong> {mail.date} ({mail.size})
                        </div>
                        {mail.hasAttachment && (
                          <div className="mt-[4px] font-bold text-[#CC3300]">
                            Pièce jointe : {mail.hasAttachment}
                          </div>
                        )}
                      </div>
                      <pre className="mt-[12px] whitespace-pre-wrap font-retro-sans text-[14px] leading-relaxed">
                        {mail.body}
                      </pre>
                    </div>
                  );
                })()
              )}

              {mailFolder === 'compose' && (
                <form
                  onSubmit={handleSendMail}
                  className="space-y-[10px] border border-[#999999] bg-[#FFFFFF] p-[12px] dark:bg-slate-800"
                >
                  <div>
                    <label htmlFor="mail-to" className="block text-[13px] font-bold">
                      À :
                    </label>
                    <input
                      id="mail-to"
                      type="text"
                      value={composeTo}
                      onChange={(e) => setComposeTo(e.target.value)}
                      placeholder="ami@caramail.com"
                      className="win98-inset mt-[3px] w-full px-[8px] py-[6px] text-[14px] text-[#000000]"
                    />
                  </div>
                  <div>
                    <label htmlFor="mail-subject" className="block text-[13px] font-bold">
                      Objet :
                    </label>
                    <input
                      id="mail-subject"
                      type="text"
                      value={composeSubject}
                      onChange={(e) => setComposeSubject(e.target.value)}
                      placeholder="Coucou de Caramail !"
                      className="win98-inset mt-[3px] w-full px-[8px] py-[6px] text-[14px] text-[#000000]"
                    />
                  </div>
                  <div>
                    <label htmlFor="mail-body" className="block text-[13px] font-bold">
                      Message :
                    </label>
                    <textarea
                      id="mail-body"
                      rows={6}
                      value={composeBody}
                      onChange={(e) => setComposeBody(e.target.value)}
                      placeholder="Écrivez votre e-mail..."
                      className="win98-inset mt-[3px] w-full px-[8px] py-[6px] text-[14px] text-[#000000]"
                    />
                  </div>
                  <div className="flex flex-wrap gap-[8px]">
                    <button type="submit" className="win98-btn px-[14px] py-[6px] text-[13px] font-bold">
                      Envoyer
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveDraft}
                      className="win98-btn px-[14px] py-[6px] text-[13px]"
                    >
                      Enregistrer le brouillon
                    </button>
                  </div>
                </form>
              )}

              {mailFolder === 'drafts' && (
                <div className="space-y-[8px]">
                  {drafts.length === 0 ? (
                    <div className="border border-[#CCCCCC] bg-[#FFFFFF] p-[14px] text-[13px] dark:bg-slate-800">
                      Aucun brouillon enregistré. Rédigez un message puis cliquez sur « Enregistrer le brouillon ».
                    </div>
                  ) : (
                    drafts.map((d) => (
                      <div
                        key={d.id}
                        className="flex flex-wrap items-center justify-between gap-[8px] border border-[#CCCCCC] bg-[#FFFFFF] p-[10px] dark:bg-slate-800"
                      >
                        <div>
                          <div className="font-bold text-[14px]">{d.subject}</div>
                          <div className="text-[12px] text-[#555555] dark:text-slate-300">
                            À : {d.to} — Sauvegardé à {d.savedAt}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setComposeTo(d.to);
                            setComposeSubject(d.subject);
                            setComposeBody(d.body);
                            setMailFolder('compose');
                          }}
                          className="win98-btn px-[10px] py-[5px] text-[12px] font-bold"
                        >
                          Reprendre
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: COMMUNAUTÉ */}
          {activeTab === 'communaute' && (
            <div className="p-[12px]">
              <h2 className="mb-[10px] border-b border-[#FF9900] pb-[6px] font-retro-sans text-[17px] font-bold text-[#CC3300] dark:text-amber-300">
                Communauté Caramail — Membres connectés ce soir
              </h2>
              <div className="grid grid-cols-1 gap-[10px] sm:grid-cols-2 lg:grid-cols-3">
                {CARAMAIL_USERS.map((user) => (
                  <div
                    key={user.pseudo}
                    className="border border-[#FF9900] bg-[#FFFFFF] p-[10px] dark:border-slate-700 dark:bg-slate-800"
                  >
                    <div className="flex items-center justify-between">
                      <strong style={{ color: user.color }}>{user.pseudo}</strong>
                      <span className="text-[11px] font-bold text-[#555555] dark:text-slate-300">
                        {user.age} ans • Dept {user.dept}
                      </span>
                    </div>
                    <p className="mt-[4px] text-[12px] text-[#333333] dark:text-slate-300">{user.bio}</p>
                    <button
                      type="button"
                      onClick={() => {
                        if (!profile.loggedIn) {
                          setProfile((p) => ({ ...p, loggedIn: true }));
                        }
                        openPrivateChat(user);
                        switchTab('carachat');
                      }}
                      className="win98-btn mt-[8px] px-[10px] py-[4px] text-[12px] font-bold"
                    >
                      Discuter en PV »
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Caramail Footer */}
          <footer className="border-t border-[#FF9900] bg-[#FFCC33] px-[10px] py-[6px] text-center text-[11px] font-bold text-[#662200]">
            © 1999-2001 Caramail.com — Charte de bonne conduite Carachat — Connexion 56k
          </footer>
        </div>
      </div>
    );
  }
);

Caramail2000Module.displayName = 'Caramail2000Module';
