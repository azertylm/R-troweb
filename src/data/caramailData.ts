import { CaramailEmail, ChatMessage, ChatUser } from '../types/retro';

export const CARAMAIL_PSEUDO_SUGGESTIONS = ['Matrix_99', 'Lola_du_34', 'DJ_Techno59', 'Cloud_PS1', 'Celine_75'];

export const CARAMAIL_ROOMS = [
  { id: '#Accueil', label: '#Accueil', topic: 'Bienvenue sur Carachat ! Merci de rester courtois, pas de flood !' },
  { id: '#Ado', label: '#Ado', topic: 'Lycée, zik, PlayStation, Skyrock et blabla du soir :-D' },
  { id: '#20-30_ans', label: '#20-30_ans', topic: 'Discussions détente, sorties, fac, boulot et soirées entre amis' },
  { id: '#Nord_Pas_de_Calais', label: '#Nord_Pas_de_Calais', topic: 'Les Ch’tis du 59 et du 62 en force !! Lille, Arras, Dunkerque...' },
  { id: '#Sud_Languedoc', label: '#Sud_Languedoc', topic: 'Montpellier (34), Nîmes (30), Perpignan, soleil et cigales :)' },
  { id: '#Musique_90s', label: '#Musique_90s', topic: 'MP3, Napster, Winamp, Dance, Rap FR, Mylène & Daft Punk' },
  { id: '#Informatique_56k', label: '#Informatique_56k', topic: 'Entraide Windows 98, modems Olitec 56k, gravage CD-R et HTML' },
];

export const CARAMAIL_USERS: ChatUser[] = [
  {
    pseudo: 'Lola_du_34',
    age: 19,
    dept: '34',
    gender: 'F',
    color: '#C2185B',
    status: 'En ligne',
    bio: 'Étudiante à Montpellier, fan de ciné et de soirée entre potes :)',
  },
  {
    pseudo: 'DJ_Techno59',
    age: 22,
    dept: '59',
    gender: 'H',
    color: '#003399',
    status: 'En ligne',
    bio: 'Mix Dance/Trance sur Virtual Turntables, graveur Yamaha 4x !',
  },
  {
    pseudo: 'Neo_Matrix',
    age: 20,
    dept: '75',
    gender: 'H',
    color: '#006633',
    status: 'En ligne',
    bio: 'A vu Matrix 4 fois au ciné. Modem Olitec 56000.',
  },
  {
    pseudo: 'Puce_du_62',
    age: 17,
    dept: '62',
    gender: 'F',
    color: '#9933CC',
    status: 'En ligne',
    bio: 'Terminale ES, aime les chips au vinaigre et Skyrock le soir :-P',
  },
  {
    pseudo: 'Seb_PS1',
    age: 18,
    dept: '69',
    gender: 'H',
    color: '#CC5500',
    status: 'En ligne',
    bio: 'FF7, Metal Gear Solid, Gran Turismo — Cherche astuces !',
  },
  {
    pseudo: 'MyleneFan80',
    age: 25,
    dept: '31',
    gender: 'F',
    color: '#B71C1C',
    status: 'En ligne',
    bio: 'Toulouse — Musique, lecture et discussions sympas.',
  },
  {
    pseudo: 'ModemMan_56k',
    age: 27,
    dept: '44',
    gender: 'H',
    color: '#1E40AF',
    status: 'En ligne',
    bio: 'Webmaster MultiMania, HTML 4.0 et dépannage Windows 98.',
  },
  {
    pseudo: 'Titi_du_13',
    age: 21,
    dept: '13',
    gender: 'H',
    color: '#0F766E',
    status: 'En ligne',
    bio: 'Allez l’OM !! Connecté après 19h (heures creuses obligent).',
  },
  {
    pseudo: 'Angel_06',
    age: 23,
    dept: '06',
    gender: 'F',
    color: '#A21CAF',
    status: 'En ligne',
    bio: 'Nice, plage, voyages et petits messages sympas en PV.',
  },
  {
    pseudo: 'Kev_CS13',
    age: 16,
    dept: '59',
    gender: 'H',
    color: '#4338CA',
    status: 'En ligne',
    bio: 'Counter-Strike en LAN chez mon cousin ce week-end !',
  },
  {
    pseudo: 'Nadia_Lyon',
    age: 24,
    dept: '69',
    gender: 'F',
    color: '#BE123C',
    status: 'En ligne',
    bio: 'Aime discuter ciné (Sixième Sens !) et voyages.',
  },
  {
    pseudo: 'Zizou98_fr',
    age: 20,
    dept: '33',
    gender: 'H',
    color: '#1D4ED8',
    status: 'En ligne',
    bio: 'Champions du monde !! Bordeaux.',
  },
];

export const INITIAL_ROOM_MESSAGES: Record<string, ChatMessage[]> = {
  '#Accueil': [
    {
      id: 'init-1',
      time: '21:11',
      sender: 'Carabot',
      senderColor: '#FF6600',
      text: 'Bienvenue sur #Accueil ! Tapez /me pour une action, ou cliquez sur un pseudo pour discuter en PV.',
      isSystem: true,
    },
    {
      id: 'init-2',
      time: '21:12',
      sender: 'DJ_Techno59',
      senderColor: '#003399',
      text: 'Bonsoir tout le monde !! Quelqu’un du 59 ou du 62 ce soir ? :)',
    },
    {
      id: 'init-3',
      time: '21:13',
      sender: 'Lola_du_34',
      senderColor: '#C2185B',
      text: 'Coucou DJ_Techno59 ! Pas du 59 mais du 34 ;) ASV les nouveaux ?',
    },
    {
      id: 'init-4',
      time: '21:14',
      sender: 'Neo_Matrix',
      senderColor: '#006633',
      text: 'Arf mon forfait Wanadoo 20h est déjà presque cramé et on est que le 18 du mois :(',
    },
  ],
  '#Ado': [
    {
      id: 'ado-1',
      time: '21:10',
      sender: 'Puce_du_62',
      senderColor: '#9933CC',
      text: 'Slt !! Qui écoute Difool sur Skyrock en même temps ?? :-D',
    },
    {
      id: 'ado-2',
      time: '21:12',
      sender: 'Seb_PS1',
      senderColor: '#CC5500',
      text: 'Moi ! Et j’essaye de télécharger un MP3 de 113 sur Napster mais ça bloque à 74 % :(',
    },
  ],
  '#20-30_ans': [
    {
      id: 'v20-1',
      time: '21:08',
      sender: 'Nadia_Lyon',
      senderColor: '#BE123C',
      text: 'Bonsoir le salon ! Quelqu’un a vu Sixième Sens au cinéma cette semaine ?',
    },
    {
      id: 'v20-2',
      time: '21:11',
      sender: 'MyleneFan80',
      senderColor: '#B71C1C',
      text: 'Ouiii génial ! Surtout ne raconte pas la fin ici hein ;-)',
    },
  ],
  '#Nord_Pas_de_Calais': [
    {
      id: 'nord-1',
      time: '21:09',
      sender: 'DJ_Techno59',
      senderColor: '#003399',
      text: 'Y a du monde de Lille, Roubaix ou Lens ce soir ? :-D',
    },
    {
      id: 'nord-2',
      time: '21:12',
      sender: 'Puce_du_62',
      senderColor: '#9933CC',
      text: 'Présente ! Arras en force ;)',
    },
  ],
  '#Sud_Languedoc': [
    {
      id: 'sud-1',
      time: '21:07',
      sender: 'Lola_du_34',
      senderColor: '#C2185B',
      text: 'Coucou les sudistes ! Il fait encore 16°C à Montpellier ce soir :)',
    },
    {
      id: 'sud-2',
      time: '21:10',
      sender: 'Titi_du_13',
      senderColor: '#0F766E',
      text: 'Voisin du 13 en visite ! ASV les filles ? :-P',
    },
  ],
  '#Musique_90s': [
    {
      id: 'mus-1',
      time: '21:05',
      sender: 'DJ_Techno59',
      senderColor: '#003399',
      text: 'Qui connaît le titre techno qui passe sur Fun Radio avec « Blue Da Ba Dee » ?',
    },
    {
      id: 'mus-2',
      time: '21:09',
      sender: 'MyleneFan80',
      senderColor: '#B71C1C',
      text: 'C’est Eiffel 65 ! Je l’ai en MP3 128k sur Winamp :-D',
    },
  ],
  '#Informatique_56k': [
    {
      id: 'info-1',
      time: '21:06',
      sender: 'ModemMan_56k',
      senderColor: '#1E40AF',
      text: 'Conseil du soir : si votre graveur CD plante en 4x, passez en 2x et fermez Winamp !',
    },
    {
      id: 'info-2',
      time: '21:11',
      sender: 'Kev_CS13',
      senderColor: '#4338CA',
      text: 'Merci ! Moi j’ai encore grillé un CD-R Verbatim à 12 francs tout à l’heure :(',
    },
  ],
};

export const AMBIENT_CHAT_LINES: string[] = [
  'Quelqu’un du 59 ici ? ASV ?',
  'Ma facture France Télécom va encore faire hurler mes parents ce bimestre :(',
  'Pfff j’ai téléchargé un MP3 pendant 25 minutes et c’était pas la bonne chanson !!',
  'Qui joue à Counter-Strike ou Quake III ce week-end ?',
  'Faut que je laisse le téléphone libre dans 10 min, ma tante doit appeler :-P',
  'Vous utilisez quoi comme skin sur Winamp ? Moi j’ai le skin Matrix :)',
  'Est-ce que quelqu’un sait comment mettre un compteur de visites sur MultiMania ?',
  'Re ! Désolé ça a coupé d’un coup le modem 56k a décroché :(',
];

export const INITIAL_CARAMAIL_EMAILS: CaramailEmail[] = [
  {
    id: 'mail-1',
    from: 'L’équipe Caramail',
    fromEmail: 'bienvenue@caramail.com',
    subject: 'Bienvenue sur votre boîte Caramail gratuite (5 Mo) !',
    date: '11/05/2000 18:04',
    size: '4 Ko',
    read: false,
    body: `Bonjour et bienvenue dans la grande famille Caramail !

Votre adresse électronique gratuite est désormais active avec 5 Mo d'espace de stockage.
N'oubliez pas de venir discuter en direct sur le Carachat avec des milliers de membres francophones dans nos salons thématiques et régionaux !

Astuce : pensez à vider régulièrement votre corbeille afin de ne pas saturer votre quota de 5 Mo.

Amicalement,
L'équipe Caramail.com`,
  },
  {
    id: 'mail-2',
    from: 'Sandrine_du_75',
    fromEmail: 'sandrine75@caramail.com',
    subject: 'TR: TR: TR: CHAINE PORTE-BONHEUR (A LIRE ABSOLUMENT !!!)',
    date: '10/05/2000 22:41',
    size: '6 Ko',
    read: false,
    body: `Coucou !!

Je t'envoie ce petit porte-bonheur qui fait le tour du monde depuis 1998 !!!
Si tu transfères cet e-mail à 10 amis dans les 15 prochaines minutes, un vœu très cher se réalisera avant vendredi soir :-D

Ne brise surtout pas la chaîne ! Un garçon de Limoges a ignoré ce mail et son modem 56k a grillé le lendemain matin !!

Gros bisous,
Sandrine`,
  },
  {
    id: 'mail-3',
    from: 'Service Client Wanadoo',
    fromEmail: 'facturation@wanadoo.fr',
    subject: 'ALERTE : Vous avez consommé 48h12 sur votre forfait 50h',
    date: '09/05/2000 14:20',
    size: '3 Ko',
    read: true,
    body: `Cher abonné,

Nous vous informons qu'au 09 mai 2000, votre consommation cumulée sur votre Forfait Intégrale 50 heures atteint déjà 48 heures et 12 minutes.

Au-delà des 50 heures incluses, toute minute supplémentaire sera facturée au tarif hors-forfait de 0,25 F TTC/min.
Pensez à bien fermer votre connexion RTC en cliquant sur « Déconnecter » dans la barre des tâches Windows 98.

Cordialement,
Votre Service Clients Wanadoo`,
  },
  {
    id: 'mail-4',
    from: 'Julien (Kev_CS13)',
    fromEmail: 'julien_lan59@caramail.com',
    subject: 'Soirée LAN Counter-Strike samedi chez Nico !',
    date: '08/05/2000 19:55',
    size: '5 Ko',
    read: true,
    body: `Salut !

On fait une grosse LAN samedi à partir de 14h dans le garage de Nico !
Ramène ta tour, ton écran CRT 17 pouces (fais gaffe il est lourd !), ta rallonge multiprise, ton câble RJ45 croisé et un paquet de chips.

On a un hub 8 ports 10 Mbps et on va faire du Counter-Strike (de_dust & cs_mansion), Age of Empires II et Quake III jusqu'à 4h du matin !
Confirme-moi par mail ou sur Carachat ce soir.

A+
Julien`,
  },
  {
    id: 'mail-5',
    from: 'Tonton Bernard',
    fromEmail: 'b.dupont@club-internet.fr',
    subject: 'TR: Trop drôle !! A voir absolument (humour_bureau.pps)',
    date: '06/05/2000 11:12',
    size: '412 Ko',
    read: true,
    hasAttachment: 'humour_bureau.pps (408 Ko)',
    body: `Bonjour !

Un collègue m'a envoyé ce diaporama PowerPoint vraiment très rigolo sur les chats qui font la sieste sur les claviers d'ordinateur !
Pense à allumer les haut-parleurs de ton PC pour entendre la petite musique MIDI.

Attention : pièce jointe un peu lourde (408 Ko), prévois 2 minutes de téléchargement en 56k.

Bises à toute la famille,
Tonton Bernard`,
  },
];
