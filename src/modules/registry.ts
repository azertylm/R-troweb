import { RetroModuleMeta } from '../types/retro';

/**
 * Registre modulaire de RétroWeb.
 * Phase 1 : Google 1998, Lycos 1999, Caramail 2000, YouTube 2005.
 * Phase 2 prête à l'extension : MSN Messenger / Hotmail, Skyblog, AltaVista, Voila.
 */
export const RETRO_MODULES: RetroModuleMeta[] = [
  {
    id: 'google',
    label: 'Google 1998',
    shortLabel: 'Google 98',
    year: '1998',
    defaultUrl: 'http://www.google.com/intl/fr/',
    waybackTimestamp: '19981202230410',
    description: 'Google! Beta — Le moteur de recherche des débuts (1998-1999)',
  },
  {
    id: 'lycos',
    label: 'Lycos 1999',
    shortLabel: 'Lycos 99',
    year: '1999',
    defaultUrl: 'http://www.lycos.fr/',
    waybackTimestamp: '19991128141200',
    description: 'Lycos France — Va chercher ! Portail, annuaire et MultiMania (1999-2000)',
  },
  {
    id: 'caramail',
    label: 'Caramail 2000',
    shortLabel: 'Caramail',
    year: '2000',
    defaultUrl: 'http://www.caramail.com/',
    waybackTimestamp: '20000511092400',
    description: 'Caramail & Carachat — Le webmail et chat culte francophone (1999-2001)',
  },
  {
    id: 'youtube',
    label: 'YouTube 2005',
    shortLabel: 'YouTube 05',
    year: '2005',
    defaultUrl: 'http://www.youtube.com/',
    waybackTimestamp: '20051215120000',
    description: 'YouTube — Broadcast Yourself, étoiles et lecteur Flash (2005-2006)',
  },
];

export const PHASE_2_ROADMAP = [
  { name: 'MSN Messenger / Hotmail', era: '2001-2004' },
  { name: 'Skyblog', era: '2003-2006' },
  { name: 'AltaVista', era: '1997-1999' },
  { name: 'Voila.fr', era: '1999-2002' },
];
