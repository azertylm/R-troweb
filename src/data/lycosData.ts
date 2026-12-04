import { LycosCategory, PollOption } from '../types/retro';

export const LYCOS_CATEGORIES: LycosCategory[] = [
  {
    id: 'actualites',
    title: 'Actualités',
    subtitle: 'Dépêches, Météo, Bug 2000, Presse',
    subLinks: ['Bug de l’An 2000', 'Météo France', 'Dépêches AFP', 'Économie'],
    featuredSlugs: ['bug-an-2000', 'meteo-france-1999', 'wanadoo'],
  },
  {
    id: 'informatique',
    title: 'Informatique & Internet',
    subtitle: 'Forfaits 56k, Hardware, Freewares, Windows 98',
    subLinks: ['Forfaits 56k', 'Télécharger.com', 'Hardware.fr', 'Windows 98'],
    featuredSlugs: ['wanadoo', 'france-telecom-56k', 'telecharger-com', 'hardware-fr-1999', 'club-internet'],
  },
  {
    id: 'musique',
    title: 'Musique & MP3',
    subtitle: 'Winamp, Napster, Skyrock, Skins, CD-R',
    subLinks: ['Guide MP3 & Winamp', 'Napster P2P', 'Skyrock FM', 'Paroles & MIDI'],
    featuredSlugs: ['guide-mp3-winamp', 'napster-france', 'skyrock-1999'],
  },
  {
    id: 'jeux-video',
    title: 'Jeux Vidéo',
    subtitle: 'PlayStation, PC, Game Boy, Soluces & Codes',
    subLinks: ['JeuxVideo.com', 'Soluce FF7', 'Lara Croft', 'Pokémon 99'],
    featuredSlugs: ['jeuxvideo-1999', 'soluce-ff7', 'lara-croft-fanclub', 'pokemon-france-99'],
  },
  {
    id: 'cinema-tv',
    title: 'Cinéma & TV',
    subtitle: 'Horaires, Matrix, Star Wars, Séries TV',
    subLinks: ['AlloCiné 1999', 'Box-Office', 'Bandes-annonces QuickTime'],
    featuredSlugs: ['allocine-1999', 'skyrock-1999'],
  },
  {
    id: 'sports',
    title: 'Sports',
    subtitle: 'Foot D1, Champions 98, F1, Tennis',
    subLinks: ['Coupe du Monde 98', 'L’Équipe.fr', 'Résultats D1'],
    featuredSlugs: ['coupe-du-monde-98', 'lequipe-1999'],
  },
  {
    id: 'rencontres-chat',
    title: 'Rencontres & Chat',
    subtitle: 'Salons IRC, Carachat, Voila, 3615',
    subLinks: ['Voila & 3615', 'Salons de discussion', 'Clubs d’amis'],
    featuredSlugs: ['minitel-voila', 'club-internet'],
  },
  {
    id: 'pages-perso',
    title: 'Pages Perso',
    subtitle: 'MultiMania 20 Mo, GIFs, Livres d’or, HTML',
    subLinks: ['MultiMania', 'Soluce FF7', 'Astuces Win98', 'PokéFrance'],
    featuredSlugs: ['multimania', 'soluce-ff7', 'astuces-windows98', 'lara-croft-fanclub', 'pokemon-france-99'],
  },
];

export const LYCOS_TOP_SEARCHES = [
  { rank: 1, label: 'Zidane', query: 'Zidane' },
  { rank: 2, label: 'Lara Croft', query: 'Lara Croft' },
  { rank: 3, label: 'Pokémon', query: 'Pokemon' },
  { rank: 4, label: 'Bug 2000', query: 'Bug 2000' },
  { rank: 5, label: 'MP3', query: 'MP3' },
];

export const LYCOS_INITIAL_POLL: PollOption[] = [
  { id: 'pret', label: 'Oui, j’ai sauvegardé mes disquettes !', votes: 142 },
  { id: 'inquiet', label: 'Un peu inquiet pour mon Windows 98', votes: 98 },
  { id: 'canular', label: 'Non, c’est du vent médiatique', votes: 184 },
  { id: 'bougies', label: 'J’ai acheté des bougies et des pâtes', votes: 61 },
];
