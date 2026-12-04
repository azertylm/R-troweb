import { ChatMessage, ChatUser, PollOption, RetroPage } from '../types/retro';

/**
 * Normalise une chaîne pour la recherche tolérante aux accents et à la casse.
 */
export function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
}

/**
 * Recherche dans le catalogue de sites rétro français (utilisé par Google 1998 et Lycos 1999).
 */
export function searchRetroSites(
  query: string,
  pages: RetroPage[],
  scope: 'all' | 'web' | 'annuaire' | 'multimania' = 'all'
): RetroPage[] {
  const normalizedQuery = normalizeText(query);
  const filteredByScope =
    scope === 'all'
      ? pages
      : scope === 'web'
        ? pages
        : pages.filter((p) => p.scope === scope);

  if (!normalizedQuery) {
    return filteredByScope;
  }

  const tokens = normalizedQuery.split(/\s+/).filter(Boolean);

  const scored = filteredByScope
    .map((page) => {
      const titleNorm = normalizeText(page.title);
      const snippetNorm = normalizeText(page.snippet);
      const urlNorm = normalizeText(page.url);
      const categoryNorm = normalizeText(page.category);
      const keywordsNorm = page.keywords.map(normalizeText).join(' ');

      let score = 0;
      for (const token of tokens) {
        if (titleNorm.includes(token)) score += 10;
        if (keywordsNorm.includes(token)) score += 7;
        if (categoryNorm.includes(token)) score += 5;
        if (urlNorm.includes(token)) score += 4;
        if (snippetNorm.includes(token)) score += 3;
      }

      if (titleNorm.includes(normalizedQuery)) score += 12;

      return { page, score };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || b.page.hitCounter - a.page.hitCounter);

  return scored.map((item) => item.page);
}

/**
 * Extrait un identifiant YouTube valide (11 caractères) depuis une URL complète,
 * un lien youtu.be, un lien shorts/embed ou un ID brut.
 */
export function extractYouTubeId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  // ID brut de 11 caractères
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  // URLs YouTube classiques
  const patterns = [
    /(?:youtube\.com\/watch\?(?:.*&)?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/v\/)([a-zA-Z0-9_-]{11})/,
  ];

  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match && match[1]) {
      return match[1];
    }
  }

  return null;
}

/**
 * Calcule la note moyenne 5 étoiles en intégrant l'éventuel vote local de l'utilisateur.
 */
export function calculateAverageRating(
  baseRating: number,
  baseCount: number,
  userRating: number | null
): { average: number; totalRatings: number } {
  if (!userRating || userRating < 1 || userRating > 5) {
    return {
      average: Math.round(baseRating * 100) / 100,
      totalRatings: baseCount,
    };
  }
  const totalRatings = baseCount + 1;
  const average = (baseRating * baseCount + userRating) / totalRatings;
  return {
    average: Math.round(average * 100) / 100,
    totalRatings,
  };
}

/**
 * Calcule les pourcentages du sondage Lycos 1999.
 */
export function calculatePollPercentages(
  options: PollOption[]
): { id: string; label: string; votes: number; percent: number }[] {
  const total = options.reduce((sum, opt) => sum + opt.votes, 0);
  return options.map((opt) => ({
    ...opt,
    percent: total === 0 ? 0 : Math.round((opt.votes / total) * 100),
  }));
}

export interface ParsedEmoticonPart {
  type: 'text' | 'smiley';
  value: string;
  code?: 'smile' | 'wink' | 'tongue' | 'grin' | 'sad' | 'surprised' | 'heart';
}

const SMILEY_REGEX = /(:-?\)|;-?\)|[:;]-?[Pp]|[:;]-?[Dd]|:-?\(|:-?[Oo]|<3)/g;

/**
 * Découpe un message Carachat en segments texte et smileys rétro jaunes.
 */
export function tokenizeCarachatEmoticons(text: string): ParsedEmoticonPart[] {
  const parts: ParsedEmoticonPart[] = [];
  let lastIndex = 0;

  for (const match of text.matchAll(SMILEY_REGEX)) {
    const index = match.index ?? 0;
    const token = match[0];

    if (index > lastIndex) {
      parts.push({ type: 'text', value: text.slice(lastIndex, index) });
    }

    let code: ParsedEmoticonPart['code'] = 'smile';
    if (token === '<3') code = 'heart';
    else if (token.endsWith('P') || token.endsWith('p')) code = 'tongue';
    else if (token.endsWith('D') || token.endsWith('d')) code = 'grin';
    else if (token.endsWith('(')) code = 'sad';
    else if (token.endsWith('O') || token.endsWith('o')) code = 'surprised';
    else if (token.startsWith(';')) code = 'wink';

    parts.push({ type: 'smiley', value: token, code });
    lastIndex = index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', value: text.slice(lastIndex) });
  }

  return parts.length > 0 ? parts : [{ type: 'text', value: text }];
}

/**
 * Parse une saisie utilisateur Carachat (détecte /me et formate l'horodatage [HH:MM]).
 */
export function parseCarachatInput(
  rawText: string,
  sender: string,
  senderColor: string,
  now: Date = new Date()
): ChatMessage | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const time = `${hh}:${mm}`;
  const id = `msg-${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`;

  if (/^\/me\s+/i.test(trimmed)) {
    return {
      id,
      time,
      sender,
      senderColor,
      text: trimmed.replace(/^\/me\s+/i, ''),
      isAction: true,
    };
  }

  return {
    id,
    time,
    sender,
    senderColor,
    text: trimmed,
    isAction: false,
  };
}

/**
 * Moteur conversationnel 100 % autonome (style Carachat 1999-2000) qui réagit
 * au message de l'utilisateur en français authentique de l'époque.
 */
export function generateCarachatReply(
  roomName: string,
  userMessage: string,
  userPseudo: string,
  roomUsers: ChatUser[],
  seed: number = 0
): { sender: ChatUser; text: string; isAction?: boolean } {
  const norm = normalizeText(userMessage);
  const candidates = roomUsers.filter((u) => u.pseudo !== userPseudo);
  const chosen =
    candidates.length > 0
      ? candidates[Math.abs(seed) % candidates.length]
      : {
          pseudo: 'Lola_du_34',
          age: 19,
          dept: '34',
          gender: 'F' as const,
          color: '#CC0066',
          status: 'En ligne',
          bio: 'Fan de Mylène Farmer et de chat le soir',
        };

  if (norm.includes('asv')) {
    return {
      sender: chosen,
      text: `${chosen.age} / ${chosen.gender} / ${chosen.dept} :) et toi ${userPseudo} ?`,
    };
  }
  if (norm.includes('salut') || norm.includes('coucou') || norm.includes('bonjour') || norm.includes('bjr') || norm.includes('slt')) {
    return {
      sender: chosen,
      text: `Slt ${userPseudo} !! Bienvenue sur ${roomName} :-D tu viens de quel dept ?`,
    };
  }
  if (norm.includes('56k') || norm.includes('modem') || norm.includes('forfait') || norm.includes('wanadoo') || norm.includes('aol') || norm.includes('telecom')) {
    return {
      sender: chosen,
      text: `M'en parle pas ${userPseudo}, ma mère vient de décrocher le téléphone ça m'a déco en plein téléchargement :(`,
    };
  }
  if (norm.includes('mp3') || norm.includes('napster') || norm.includes('winamp') || norm.includes('musique') || norm.includes('graver') || norm.includes('cd')) {
    return {
      sender: chosen,
      text: `J'ai lancé 3 MP3 sur Napster depuis 18h, encore 42 min pour un titre de Daft Punk en 128 kbps ;)`,
    };
  }
  if (norm.includes('ps1') || norm.includes('playstation') || norm.includes('ff7') || norm.includes('counter') || norm.includes('jeux') || norm.includes('zelda') || norm.includes('pokemon')) {
    return {
      sender: chosen,
      text: `Trop fort ! Moi je suis bloqué au CD2 de Final Fantasy VII, quelqu'un a la soluce sur JeuxVideo.com ? :-P`,
    };
  }
  if (norm.includes('2000') || norm.includes('bug')) {
    return {
      sender: chosen,
      text: `Mon oncle m'a dit de débrancher le PC avant minuit pour le bug de l'an 2000 lol :D`,
    };
  }
  if (norm.includes('59') || norm.includes('62') || norm.includes('nord') || norm.includes('lille')) {
    return {
      sender: chosen,
      text: `Ouais présent du 59 ! Il pleut sur Lille comme d'hab mais le modem 56k chauffe bien ;)`,
    };
  }
  if (norm.includes('pv') || norm.includes('prive')) {
    return {
      sender: chosen,
      text: `OK ${userPseudo}, clique sur mon pseudo dans la liste à droite pour venir en PV ;)`,
    };
  }

  const genericReplies = [
    `Carrément ${userPseudo} ! T'as un forfait combien d'heures ce mois-ci ? Moi 20h Libertysurf :-P`,
    `Haha pas mal ${userPseudo} :-D Quelqu'un a déjà testé le nouveau moteur Google ? Ça charge super vite en 56k !`,
    `lol c'est clair ! Sinon tu vas sur des pages perso MultiMania des fois ${userPseudo} ?`,
    `Moi j'écoute Skyrock en fond pendant que je grave un CD-R en 4x, faut surtout pas bouger la souris sinon ça plante :(`,
    `Sympa de te voir sur ${roomName} ${userPseudo} :) ASV ?`,
  ];

  return {
    sender: chosen,
    text: genericReplies[Math.abs(seed + userMessage.length) % genericReplies.length],
  };
}

/**
 * Construit un lien propre vers web.archive.org pour l'URL rétro affichée.
 */
export function buildWaybackUrl(retroUrl: string, timestamp: string = '19991128'): string {
  const cleanUrl = retroUrl.replace(/^https?:\/\//i, '');
  return `https://web.archive.org/web/${timestamp}/http://${cleanUrl}`;
}
