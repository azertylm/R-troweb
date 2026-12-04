import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildWaybackUrl,
  calculateAverageRating,
  calculatePollPercentages,
  extractYouTubeId,
  generateCarachatReply,
  parseCarachatInput,
  searchRetroSites,
  tokenizeCarachatEmoticons,
} from './retroLogic';
import { RetroPage } from '../types/retro';

const SAMPLE_PAGES: RetroPage[] = [
  {
    slug: 'wanadoo',
    title: 'Wanadoo - Bienvenue sur le portail Internet',
    url: 'http://www.wanadoo.fr/',
    snippet: 'Votre fournisseur accès 56k France Télécom et messagerie.',
    sizeKb: 18,
    date: '14 Oct 1999',
    category: 'Informatique & Internet',
    scope: 'web',
    keywords: ['wanadoo', '56k', 'france telecom', 'internet'],
    theme: {
      bg: '#FFFFFF',
      headerBg: '#FF6600',
      headerText: '#FFFFFF',
      accent: '#003399',
      sidebarBg: '#FFF3E0',
    },
    marqueeText: 'Forfait 50 heures!',
    hitCounter: 145280,
    badgeText: '800x600',
    sidebarLinks: [],
    sections: [],
    waybackUrl: 'https://web.archive.org/web/19991014/http://www.wanadoo.fr/',
  },
  {
    slug: 'multimania-ff7',
    title: 'Page Perso FF7 — Soluce Complète',
    url: 'http://www.multimania.fr/cloud77/ff7/',
    snippet: 'Toutes les matérias et chocobos dorés sur PlayStation.',
    sizeKb: 24,
    date: '02 Nov 1999',
    category: 'Jeux Vidéo',
    scope: 'multimania',
    keywords: ['final fantasy', 'ff7', 'soluce', 'playstation', 'multimania'],
    theme: {
      bg: '#000033',
      headerBg: '#000080',
      headerText: '#FFFF00',
      accent: '#00CCFF',
      sidebarBg: '#001144',
    },
    marqueeText: 'Bienvenue sur ma page perso!',
    hitCounter: 4820,
    badgeText: 'Netscape 4',
    sidebarLinks: [],
    sections: [],
    waybackUrl: 'https://web.archive.org/web/19991102/http://www.multimania.fr/',
  },
];

test('searchRetroSites matches accents-insensitively and respects scope', () => {
  const res1 = searchRetroSites('télécom', SAMPLE_PAGES, 'all');
  assert.equal(res1.length, 1);
  assert.equal(res1[0].slug, 'wanadoo');

  const res2 = searchRetroSites('ff7', SAMPLE_PAGES, 'multimania');
  assert.equal(res2.length, 1);
  assert.equal(res2[0].slug, 'multimania-ff7');

  const res3 = searchRetroSites('wanadoo', SAMPLE_PAGES, 'multimania');
  assert.equal(res3.length, 0);
});

test('extractYouTubeId parses watch URLs, short links, shorts, embeds, and raw IDs', () => {
  assert.equal(extractYouTubeId('jNQXAC9IVRw'), 'jNQXAC9IVRw');
  assert.equal(
    extractYouTubeId('https://www.youtube.com/watch?v=dMH0bHeiRNg&feature=related'),
    'dMH0bHeiRNg'
  );
  assert.equal(extractYouTubeId('https://youtu.be/KmtzQCSh6xk?t=12'), 'KmtzQCSh6xk');
  assert.equal(extractYouTubeId('https://www.youtube.com/shorts/J---aiyznGQ'), 'J---aiyznGQ');
  assert.equal(extractYouTubeId('https://www.youtube.com/embed/_OBlgSz8sSM'), '_OBlgSz8sSM');
  assert.equal(extractYouTubeId('not a youtube link'), null);
});

test('calculateAverageRating computes updated 5-star average cleanly', () => {
  assert.deepEqual(calculateAverageRating(4.5, 100, null), {
    average: 4.5,
    totalRatings: 100,
  });
  const updated = calculateAverageRating(4.0, 3, 5);
  assert.equal(updated.totalRatings, 4);
  assert.equal(updated.average, 4.25);
});

test('calculatePollPercentages computes integer percentages summing sensibly', () => {
  const out = calculatePollPercentages([
    { id: 'a', label: 'Oui', votes: 30 },
    { id: 'b', label: 'Non', votes: 70 },
  ]);
  assert.equal(out[0].percent, 30);
  assert.equal(out[1].percent, 70);

  const empty = calculatePollPercentages([{ id: 'a', label: 'Oui', votes: 0 }]);
  assert.equal(empty[0].percent, 0);
});

test('tokenizeCarachatEmoticons splits text and classic emoticons', () => {
  const parts = tokenizeCarachatEmoticons('Salut :) ça va ;-P ?');
  assert.equal(parts.length, 5);
  assert.equal(parts[1].type, 'smiley');
  assert.equal(parts[1].code, 'smile');
  assert.equal(parts[3].type, 'smiley');
  assert.equal(parts[3].code, 'tongue');
});

test('parseCarachatInput handles /me actions and trims empty input', () => {
  assert.equal(parseCarachatInput('   ', 'Matrix_99', '#0000FF'), null);

  const fixedDate = new Date('2000-05-11T21:07:00Z');
  const normal = parseCarachatInput('Salut tout le monde !', 'Matrix_99', '#0000FF', fixedDate);
  assert.ok(normal);
  assert.equal(normal.isAction, false);
  assert.equal(normal.text, 'Salut tout le monde !');

  const action = parseCarachatInput('/me boit un Orangina', 'Matrix_99', '#0000FF', fixedDate);
  assert.ok(action);
  assert.equal(action.isAction, true);
  assert.equal(action.text, 'boit un Orangina');
});

test('generateCarachatReply responds contextually to ASV and 56k messages', () => {
  const users = [
    {
      pseudo: 'DJ_Techno59',
      age: 21,
      dept: '59',
      gender: 'H' as const,
      color: '#003399',
      status: 'En ligne',
      bio: 'Trance & Winamp',
    },
  ];
  const asvReply = generateCarachatReply('#Accueil', 'ASV ?', 'Matrix_99', users, 0);
  assert.equal(asvReply.sender.pseudo, 'DJ_Techno59');
  assert.match(asvReply.text, /21 \/ H \/ 59/);

  const modemReply = generateCarachatReply('#Accueil', 'mon modem 56k rame', 'Matrix_99', users, 0);
  assert.match(modemReply.text, /téléphone|déco/i);
});

test('buildWaybackUrl formats archive links properly', () => {
  assert.equal(
    buildWaybackUrl('http://www.lycos.fr/annuaire/', '19991128'),
    'https://web.archive.org/web/19991128/http://www.lycos.fr/annuaire/'
  );
});
