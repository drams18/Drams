/* ══════════════════════════════════════════════════════
   MUSEUM.JS : Portfolio data (sections content)
   Arphan DRAME : Développeur Web Full Stack

   Source UNIQUE du contenu, lue par les deux modes :
     • mode aventure  → fenêtres des lieux (src/aventure/portfolio/data.js)
     • mode classique → HTML généré par scripts/build-classic.mjs
       (npm run build après toute modification de ce fichier)
   `slug` = identifiant stable utilisé dans les liens (#projets/skywalk).

   Données réelles. Ne pas exagérer les expériences :
     • SkyWalk = projet PERSONNEL : démarré à plusieurs à l'ETNA, repris et
       poursuivi seul (l'essentiel du travail). Ne pas écrire « équipe de 7 ».
     • Crowdin (clone) = projet scolaire ETNA en binôme.
     • Pool Party Experience = projet EN COURS.
     • Wild Kédougou / Prospectly / ISLAAH / Tournée = projets PERSONNELS.
     • Tournée = outil d'enquêteur, accès privé (texte neutre : ne pas dire que c'est pour mon propre usage) : captures faites
       avec des ménages FICTIFS, jamais de vraies données.
     • Projets DevPhantom = travail d'équipe (~4 personnes).
   ══════════════════════════════════════════════════════ */

'use strict';

// Couleur dédiée à chaque catégorie de projet (galerie : carte + onglet).
const CATEGORY_ACCENT = {
  'Professionnel': '#19e8ff', // cyan
  'Personnel':     '#ff2bb0', // magenta
  'Scolaire':      '#8a3bff', // violet
};

const SECTIONS = {
  profile: {
    id: 'profile',
    label: 'PROFIL & SKILLS',
    accent: '#19e8ff',
    bio: {
      name: 'Arphan DRAME',
      title: 'Développeur web freelance',
      location: 'Île-de-France',
      availability: 'Disponible pour vos projets',
      // Badge du mode aventure : ce que je propose (plus de recherche d'emploi).
      seeking: 'Disponible pour vos projets · devis gratuit',
      description: 'Développeur web freelance en Île-de-France. Je pars de votre besoin, je le comprends, et je le transforme en site ou en outil concret, de la page d\'accueil jusqu\'au serveur. Je vous explique chaque étape simplement.',
      photo: 'assets/img/profile.jpg',
      languages: [
        { label: 'Français', level: 'Natif' },
        { label: 'Anglais', level: 'B2' },
        { label: 'Espagnol', level: 'A2' },
        { label: 'Arabe', level: 'A2' },
      ],
      socials: [
        { label: 'GitHub', url: 'https://github.com/drams18' },
        { label: 'LinkedIn', url: 'https://www.linkedin.com/in/arphan-drame/' },
        { label: 'Instagram', url: 'https://www.instagram.com/nahpra.dev/' },
      ],
    },

    // Message principal affiché en avant du bloc compétences.
    positioning: 'Je crée des sites et des outils qui aident les commerces, artisans et indépendants à trouver des clients et à gagner du temps.',

    // Expérience en une phrase (mode aventure). Symfony / PHP / MySQL = projets
    // DevPhantom (en équipe) ; React / TypeScript = projets personnels.
    aboutStack: 'Près de 3 ans en entreprise chez DevPhantom, en alternance : plateformes web et applications mobiles, en équipe. En projet personnel, j\'ai publié une application sur l\'App Store.',

    qualities: [
      'Adaptabilité',
      'Apprentissage rapide',
      'Autonomie',
      'Résolution de problèmes',
      'Esprit d\'analyse',
      'Travail d\'équipe',
      'Comprendre un besoin métier',
      'Frontend & Backend',
    ],

    // Compétences organisées par catégorie (pas de barres de pourcentage).
    skillGroups: [
      { label: 'Frontend', items: ['React', 'React Native', 'Next.js', 'TypeScript', 'JavaScript', 'Vite', 'Tailwind CSS', 'Redux / Zustand'] },
      { label: 'Backend', items: ['Node.js', 'Express', 'NestJS', 'Symfony', 'Laravel', 'PHP', 'Python', 'REST API', 'GraphQL'] },
      { label: 'Bases de données', items: ['MySQL', 'PostgreSQL', 'Supabase', 'Prisma', 'TypeORM'] },
      { label: 'DevOps / Infrastructure', items: ['Docker', 'Git', 'GitHub', 'GitLab', 'CI/CD', 'Nginx', 'AWS', 'GCP', 'Cloudflare'] },
      { label: 'Outils / conception', items: ['Figma', 'Jira', 'Bruno', 'API REST'] },
      { label: 'IA / LLM', items: ['Intégration IA / LLM', 'Modèles locaux & API IA selon les projets'] },
    ],
  },

  parcours: {
    id: 'parcours',
    label: 'PARCOURS',
    accent: '#8a3bff',
    // Une entrée = un onglet du carrousel : BAC · BTS · DORANCO · ETNA · DEVPHANTOM · AUTRES
    steps: [
      {
        short: 'BAC',
        slug: 'bac',
        kind: 'ACADÉMIQUE',
        date: '2020',
        title: 'Baccalauréat STI2D',
        place: 'Sciences et Technologies de l\'Industrie et du Développement Durable',
        desc: 'Bac technologique à dominante sciences de l\'ingénieur : premières bases en électronique, programmation et démarche de projet.',
      },
      {
        short: 'BTS',
        slug: 'bts',
        kind: 'ACADÉMIQUE',
        date: '2021 - début 2022',
        title: 'BTS Systèmes Numériques, option B Électronique et Communication',
        context: 'Projet de fin d\'études réalisé en équipe : « Jardin connecté », pour permettre à un jardinier de surveiller et contrôler à distance l\'humidité de son sol depuis une interface sur téléphone.',
        desc: 'Formation orientée systèmes embarqués, électronique et communication numérique.',
        role: 'Ma contribution : travail sur le capteur d\'humidité, carte Teensy 3.6 et Arduino Uno, programmation en C / C++ (carte) et C# (interface). Le câblage, le prototype et certains composants ont été réalisés avec l\'équipe.',
        photos: [
          { file: 'jardin-connecte-montage', alt: 'Banc de test du capteur capacitif d\'humidité du sol, avec le logiciel Arduino' },
          { file: 'jardin-connecte-materiel', alt: 'Matériel nécessaire à ma partie du projet' },
        ],
      },
      {
        short: 'DORANCO',
        slug: 'doranco',
        kind: 'ACADÉMIQUE',
        date: '01/2023 - 06/2023',
        title: 'Formation Développeur Web Full Stack',
        place: 'Doranco',
        logo: 'doranco-logo',
        desc: 'Six mois de formation au développement web full stack, avant l\'entrée à l\'ETNA.',
      },
      {
        short: 'ETNA',
        slug: 'etna',
        kind: 'ACADÉMIQUE',
        date: '10/2023 - 10/2026',
        title: 'ETNA, Bachelor puis Master',
        logo: 'etna-logo',
        details: [
          'Bachelor Concepteur Développeur d\'Applications Web (2023 → 2024)',
          'Master Architecte de Systèmes d\'Information (2024 → 2026)',
        ],
        desc: 'Une formation qui m\'a permis de travailler sur des projets techniques en équipe et de développer une approche orientée architecture, développement et résolution de problèmes.',
      },
      {
        short: 'DEVPHANTOM',
        slug: 'devphantom',
        kind: 'PROFESSIONNEL',
        date: '01/2024 - 10/2026',
        title: 'Développeur Web Full Stack en alternance',
        logo: 'devphantom-logo-recadre',
        place: 'DevPhantom · en parallèle de l\'ETNA · équipe d\'environ 4 personnes',
        context: 'Après les rendez-vous clients : compréhension du besoin, récupération des idées et fonctionnalités, définition de la solution, développement ou reprise de projets, création de fonctionnalités et de SaaS. Travail avec Jira, méthodologie Agile, adaptation aux contraintes techniques et métier.',
        desc: 'Une caractéristique importante de mon profil ici : m\'adapter rapidement à un nouveau projet et apprendre les technologies nécessaires au besoin.',
        role: 'Projets clients : Infinitia, Allsab-MS, Hexagon, GEXP. Projets internes (applications mobiles) : BADN, Ilamiria. Détail dans la Galerie.',
      },
      {
        short: 'AUTRES',
        slug: 'autres',
        kind: 'PROFESSIONNEL',
        date: 'Avant / pendant le parcours informatique',
        title: 'Autres expériences',
        desc: 'Un parcours varié, à l\'aise dans la relation avec le public, avant de me consacrer au développement. Ces expériences restent secondaires par rapport au développement informatique.',
        details: [
          'City One, RATP : accueil et accompagnement des voyageurs dans le métro, vente de titres de transport, assistance aux usagers.',
          'City One, missions d\'accueil : accueil du public, standard téléphonique, orientation des visiteurs, dans différents environnements professionnels (dont La Poste Mobile).',
          'Super U : expérience de vente pendant environ un mois.',
        ],
      },
    ],
    // Images (mode classique, converties par npm run images depuis assets/img/_raw/) :
    //   logo   → logo de l'école / l'entreprise, en tête du panneau
    //   photos → illustrations de l'étape (`file` sans extension, `alt` = légende)
    // Jalons ponctuels (mode classique : petits points sur la frise).
    // `step` = l'étape pendant laquelle le jalon a eu lieu. Les projets datés
    // (`date` dans SECTIONS.projets.items) s'y ajoutent automatiquement.
    milestones: [
      { slug: 'bts-diplome', kind: 'DIPLÔME', date: '2022', title: 'BTS Systèmes Numériques obtenu', step: 'bts' },
      { slug: 'pix', kind: 'CERTIFICATION', date: '2022', title: 'Certification Pix', desc: 'Certification des compétences numériques.', logo: 'pix-logo' },
      { slug: 'piscine-etna', kind: 'ÉTAPE', date: '10/2023', title: 'Piscine ETNA', desc: 'Période intensive d\'admission, point de départ du cursus ETNA.', step: 'etna' },
      { slug: 'bachelor', kind: 'DIPLÔME', date: '2024', title: 'Bachelor Concepteur Développeur d\'Applications Web', step: 'etna' },
      { slug: 'master', kind: 'DIPLÔME', date: '10/2026', title: 'Master Architecte de Systèmes d\'Information', step: 'etna' },
    ],
  },

  contact: {
    id: 'contact',
    label: 'CONTACT',
    accent: '#ff2bb0',
    email: 'arphandrame0@gmail.com',
    phone: '07 67 31 84 26',
    // Même numéro pour WhatsApp (wa.me attend le numéro international, sans +).
    whatsapp: '33767318426',
    whatsappText: 'Bonjour Arphan, je vous contacte depuis votre site au sujet d\'un projet.',
    instagram: 'https://www.instagram.com/nahpra.dev/',
    tiktok: 'https://www.tiktok.com/@nahpra.dev',
    // Page Facebook : données structurées seulement (pas de bulle de contact).
    facebook: 'https://www.facebook.com/profile.php?id=61597020594309',
    links: [
      { label: 'GitHub', url: 'https://github.com/drams18', color: '#f0f0f0' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/arphan-drame/', color: '#0a66c2' },
      { label: 'Instagram', url: 'https://www.instagram.com/nahpra.dev/', color: '#e1306c' },
      { label: 'Voir mon CV en PDF', url: 'assets/CV.pdf', color: '#1da1f2' },
    ],
  },

  // Activité freelance : identité légale (mentions légales, données
  // structurées). Source : avis de situation SIRENE du 27/10/2026.
  business: {
    legalName: 'Arphan Drame',
    status: 'Entrepreneur individuel (micro-entreprise)',
    siren: '109 307 629',
    siret: '109 307 629 00013',
    ape: '62.01Z, Programmation informatique',
    since: '01/09/2026',
    address: ['4 rue Firmin Gémier, Hall 9', '75018 Paris'],
    street: '4 rue Firmin Gémier, Hall 9',
    postalCode: '75018',
    city: 'Paris',
    vat: 'TVA non applicable, article 293 B du CGI',
    area: 'Île-de-France',
    priceRange: '€€',
    // Horaires : les mêmes que sur la fiche Google et dans les annuaires.
    hours: { days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '09:00', closes: '19:00', text: 'du lundi au vendredi, de 9 h à 19 h' },
  },

  projets: {
    id: 'projets',
    label: 'GALERIE PROJETS',
    accent: '#ff123d',
    // Triés Professionnel → Personnel → Scolaire.
    // pick: true → projet mis en avant (« à ne pas rater ») : repère discret
    // sur l'onglet + mention sur la carte.
    // Champs optionnels lus par le mode classique seulement :
    //   status → disponibilité affichée telle quelle (sinon : « En ligne »
    //            s'il y a un lien, « Indisponible » sinon)
    //   shots  → captures : `file` = nom dans assets/img/_raw/ (sans extension),
    //            `alt` = légende. La première sert de couverture (bulle,
    //            info-bulle, liste). npm run images les convertit en webp.
    //   device → 'mobile' : captures de téléphone (cadre portrait)
    // Site (pages Réalisations) : projets à la une, dans cet ordre (avec
    // captures et lien en ligne), puis les autres. Un slug absent d'ici
    // passe en fin de liste.
    featured: ['immoconnect', 'wild-kedougou', 'ugo', 'allsab-ms'],
    // Page Réalisations du site : un carrousel par groupe (3 au plus), dans
    // cet ordre. Seuls ces projets ont une page sur le site ; les autres
    // restent dans le mode aventure (leurs anciennes adresses /realisations/…
    // sont redirigées dans _redirects).
    groups: [
      { id: 'sites', title: 'Sites et applications web', lead: 'Réservation, comptes, outils métier : des sites et des applications web complets, en ligne.',
        slugs: ['immoconnect', 'wild-kedougou', 'orlena', 'skywalk'] },
      { id: 'apps', title: 'Applications mobiles', lead: 'Des applications qu’on installe sur son téléphone, dont deux publiées sur l’App Store.',
        slugs: ['islaah', 'tournee', 'ilamiria'] },
      { id: 'outils', title: 'Outils pour les entreprises', lead: 'Commande à emporter, relance des clients, plannings, factures : des outils de gestion pour les entreprises et les commerces.',
        slugs: ['ugo', 'hearth', 'allsab-ms', 'gexp'] },
    ],
    order: [
      'immoconnect', 'wild-kedougou', 'orlena', 'ugo', 'hearth', 'islaah', 'tournee', 'allsab-ms', 'ilamiria', 'badn', 'pool-party',
      'skywalk', 'gexp', 'hexagon', 'prospectly', 'infinitia', 'crowdin',
    ],
    // Types de projet (plus lus par le site depuis les carrousels par groupe).
    kinds: {
      vitrine:     'Site vitrine',
      reservation: 'Réservation',
      mobile:      'Application mobile',
      interne:     'Outil interne',
      plateforme:  'Plateforme web',
    },
    // Chaque projet raconté pour un client, sans jargon : le besoin, ce que
    // j'ai fait, ce que ça permet. Mêmes faits que `role` / `desc` plus bas,
    // rien d'ajouté (cadre réel : personnel, en équipe, scolaire).
    cases: {
      immoconnect: {
        kind: 'interne', label: 'Outil de gestion', frame: 'Pour un client',
        need: 'Un conseiller immobilier voulait suivre ses biens, ses vendeurs, ses acquéreurs et ses visites au même endroit, depuis son téléphone.',
        did: 'Conçu et développé seul : l\'application, les e-mails automatiques, la carte des biens et des prospects, le bon de visite à signer sur l\'écran, et la mise en ligne.',
        result: 'Le conseiller planifie une visite en quelques gestes : l\'acquéreur reçoit la confirmation, un rappel avant le rendez-vous puis une demande d\'avis. Le vendeur consulte les comptes rendus dans son espace.',
      },
      orlena: {
        kind: 'plateforme', label: 'Plateforme web', frame: 'Projet personnel, bénévole',
        need: 'Permettre aux lycéens de réviser le bac en petits groupes avec des personnes qui maîtrisent les matières, en bibliothèque ou à distance.',
        did: 'Réalisé seul et bénévolement : le site, le serveur, les comptes lycéens et organisateurs, les notifications et la mise en ligne.',
        result: 'Le lycéen trouve une séance dans ses matières et s\'inscrit en un clic. L\'organisateur crée ses séances, partage ses documents et voit qui participe. Les écrans se mettent à jour en direct.',
      },
      ugo: {
        kind: 'plateforme', label: 'Commande à emporter', frame: 'Projet personnel',
        need: 'Un boulanger ou un restaurateur veut que ses clients puissent commander à emporter depuis leur téléphone, avec une heure de retrait, sans l\'appeler.',
        did: 'Conçu et développé seul : le menu en ligne, la commande avec choix de l\'heure de retrait, le suivi de commande, l\'espace commerçant, la lecture d\'une photo d\'ardoise pour créer le menu, les fournées et l\'anti-gaspi, la notification « commande prête », une démo en direct et la mise en ligne.',
        result: 'Le client commande depuis son téléphone, choisit un créneau encore libre, paie sur place et voit en direct quand sa commande est prête. Le commerçant reçoit les commandes en direct, les fait avancer d\'un appui et gère seul son menu, ses horaires et ses créneaux. Pour démarrer, il photographie son ardoise : les produits et les prix sont recopiés, il relit avant de publier. Il indique ses fournées : le client ne choisit qu\'une heure où le produit est sorti du four, et en fin de journée les invendus passent en anti-gaspi. Chaque visiteur peut essayer sa propre boulangerie de démonstration, fictive, avec le téléphone du client et la tablette du commerçant côte à côte.',
      },
      hearth: {
        kind: 'interne', label: 'Outil de gestion', frame: 'Projet personnel',
        need: 'Aider un commerce indépendant à savoir quels clients relancer, quand les contacter et quel message leur envoyer, avec un outil simple.',
        did: 'Conçu et développé seul : l\'application, l\'import des clients et des achats, les listes de clients à relancer, l\'envoi des e-mails et la gestion du consentement.',
        result: 'Le commerçant importe son fichier, voit quels clients ne sont pas revenus et pourquoi, rédige un e-mail personnalisé et valide l\'envoi lui-même. Les clients sans accord sont écartés et la désinscription se fait en un clic. L\'outil fonctionne mais n\'est pas encore en ligne.',
      },
      'wild-kedougou': {
        kind: 'reservation', label: 'Site de réservation', frame: 'Projet personnel',
        need: 'Présenter une activité touristique au Sénégal et permettre de réserver en ligne, sans échanges de messages.',
        did: 'Conçu et développé seul : le site, la réservation, le calendrier des disponibilités, les e-mails de confirmation et le référencement Google.',
        result: 'Le visiteur découvre les formules, choisit une date libre et réserve depuis son téléphone. Les disponibilités se mettent à jour dans le calendrier et une confirmation part par e-mail.',
      },
      islaah: {
        kind: 'mobile', label: 'Application iPhone', frame: 'Projet personnel',
        need: 'S\'entraîner à reconnaître les versets du Coran, de façon ludique, sur son téléphone.',
        did: 'Réalisé seul : l\'application iPhone, le serveur qui l\'alimente et la publication sur l\'App Store.',
        result: 'On écoute des récitations, on joue à plusieurs modes de quiz et on suit sa progression juz par juz. On peut aussi lire le Coran en entier avec la récitation verset par verset, ajouter des amis et les défier en duel, en direct. L\'application se télécharge sur l\'App Store.',
      },
      tournee: {
        kind: 'mobile', label: 'Application installable', frame: 'Projet personnel',
        need: 'Un enquêteur qui interroge des ménages à domicile reçoit ses adresses sur des fiches papier : il doit savoir qui appeler, chez qui repasser et dans quel ordre faire sa tournée.',
        did: 'Conçu et développé seul : l\'application qui s\'installe sur le téléphone, la lecture automatique des fiches, la carte, le calcul de la tournée, l\'agenda des rendez-vous avec rappels, et la mise en ligne.',
        result: 'On photographie une fiche : elle est redressée et lue, et le ménage est créé sans rien recopier. On appelle ou on envoie un SMS en un appui, on change le statut d\'un geste, et la carte montre où en est chaque ménage. La tournée du jour est calculée selon le temps de trajet réel, à pied, à vélo ou en voiture. La lecture des fiches se fait dans le téléphone : aucun document n\'est envoyé à un service extérieur de lecture ou d\'IA.',
      },
      'allsab-ms': {
        kind: 'interne', label: 'Outil interne', frame: 'En équipe chez DevPhantom',
        need: 'Une entreprise qui met des techniciens à disposition pour des opérations de maintenance devait gérer ses équipes au même endroit.',
        did: 'Surtout la partie serveur : connexion et droits d\'accès, espace administrateur, factures, techniciens, déplacements.',
        result: 'Pointages, congés, remboursements et planning se gèrent dans un seul outil en ligne.',
      },
      ilamiria: {
        kind: 'mobile', label: 'Application iPhone', frame: 'En équipe chez DevPhantom',
        need: 'Une application mobile créée chez DevPhantom.',
        did: 'Participation au développement, en équipe.',
        result: 'Elle est publiée sur l\'App Store. Ses écrans présentent des alertes sur les sujets tendance et des idées de contenu proposées par l\'IA.',
      },
      badn: {
        kind: 'mobile', label: 'Application mobile', frame: 'En équipe chez DevPhantom',
        need: 'Organiser une sortie entre amis sans se perdre dans les messages : budget, lieu, date, qui apporte quoi.',
        did: 'Surtout la partie serveur de l\'application.',
        result: 'Le groupe vote pour la date, suit ses sorties à venir, et une personne seule peut rejoindre un groupe.',
      },
      'pool-party': {
        kind: 'vitrine', label: 'Site vitrine', frame: 'Pour un ami',
        need: 'Un site vitrine pour présenter une activité.',
        did: 'Création du site sur WordPress.',
        result: 'Projet en cours : il n\'est pas encore terminé.',
      },
      skywalk: {
        kind: 'plateforme', label: 'Plateforme web', frame: 'Projet personnel',
        need: 'Préparer une expatriation oblige à croiser des informations dispersées : visa, démarches, budget, emploi.',
        did: 'Démarré à plusieurs à l\'ETNA, repris et poursuivi seul : j\'en ai réalisé l\'essentiel.',
        result: 'Une liste de démarches personnalisée avec rappels, une carte des destinations, le coût de la vie comparé, des offres d\'emploi et une communauté pour échanger. En français et en anglais.',
      },
      gexp: {
        kind: 'interne', label: 'Outil interne', frame: 'En équipe chez DevPhantom',
        need: 'Une entreprise voulait produire ses rapports plus facilement.',
        did: 'Écrans de gestion, génération de rapports, exports PDF, Excel et CSV.',
        result: 'Chiffre d\'affaires, commandes et facturation se consultent et s\'exportent depuis l\'outil.',
      },
      hexagon: {
        kind: 'interne', label: 'Outil interne', frame: 'En équipe chez DevPhantom',
        need: 'Faciliter le travail au quotidien et la communication interne d\'une équipe.',
        did: 'Plusieurs écrans de gestion et des fonctions de communication interne.',
        result: 'Un espace privé où l\'équipe retrouve ses informations et communique.',
      },
      prospectly: {
        kind: 'interne', label: 'Outil de recherche', frame: 'Projet personnel',
        need: 'Repérer les commerces qui n\'ont pas de site, ou un site à refaire.',
        did: 'Réalisé seul : idée, conception et développement.',
        result: 'Une recherche affiche la fiche d\'un commerce et indique s\'il a besoin d\'un site.',
      },
      infinitia: {
        kind: 'interne', label: 'Outil de gestion', frame: 'En équipe chez DevPhantom',
        need: 'Une entreprise de gestion de flottes automobiles voulait refaire son site.',
        did: 'Organisation des données, partie serveur et structure du projet, à partir d\'un échange avec le client.',
        result: 'Projet arrêté : le client a cessé de répondre avant la fin de la partie visible.',
      },
      crowdin: {
        kind: 'plateforme', label: 'Projet d\'école', frame: 'En binôme à l\'ETNA',
        need: 'Exercice d\'école : reproduire Crowdin, un outil pour traduire un site ou une application à plusieurs.',
        did: 'J\'ai réalisé la majeure partie du développement.',
        result: 'Un propriétaire crée un projet, ajoute les textes à traduire, et des traducteurs les traduisent langue par langue.',
      },
    },
    items: [
      {
        short: 'IMMOCONNECT',
        slug: 'immoconnect',
        date: '10/2026',
        title: 'ImmoConnect',
        type: 'Application web',
        category: 'Professionnel',
        pick: true,
        tech: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'React Router', 'Leaflet', 'Hono', 'Cloudflare Workers', 'Cloudflare D1', 'Cloudflare R2', 'Brevo', 'PWA'],
        // Technos principales (prises dans tech), affichées sous le titre de la fiche projet.
        mainTech: ['React', 'TypeScript', 'Hono', 'Cloudflare Workers'],
        role: 'Projet freelance réalisé seul pour un client, conseiller immobilier : conception, interface, API, base de données, e-mails automatiques et mise en ligne.',
        desc: 'Application web de suivi des visites immobilières, installable sur le téléphone. Le conseiller gère ses biens, vendeurs, acquéreurs, visites, comptes rendus et tâches ; chaque conseiller ne voit que ses propres données. Les acquéreurs, sans compte, reçoivent confirmation, rappel et demande d\'avis par e-mail et répondent par un lien personnel ; les vendeurs consultent les comptes rendus publiés pour eux. Carte des biens et des prospects vendeurs avec le DPE trouvé automatiquement dans la base de l\'ADEME, saisie d\'adresse assistée (Base Adresse Nationale), bon de visite prérempli à signer au doigt ou à imprimer, historique de chaque fiche, rappels envoyés par une tâche planifiée toutes les 5 minutes.',
        links: [
          { label: 'Voir l\'application', url: 'https://immoconnect.fr/' },
        ],
        device: 'mobile',
        shots: [
          { file: 'immoconnect-accueil', alt: 'Accueil du conseiller : visites à venir et chiffres du jour' },
          { file: 'immoconnect-carte', alt: 'Carte des biens en vente et des prospects, avec la classe DPE' },
          { file: 'immoconnect-visite', alt: 'Fiche d\'une visite : rappel et demande d\'avis programmés' },
          { file: 'immoconnect-prospects', alt: 'Prospects vendeurs à suivre jusqu\'au mandat' },
        ],
        accent: '#19e8ff',
      },
      {
        short: 'INFINITIA',
        slug: 'infinitia',
        title: 'Infinitia',
        type: 'Plateforme Web',
        category: 'Professionnel',
        tech: ['Symfony', 'Node.js', 'NestJS', 'MySQL'],
        mainTech: ['Symfony', 'NestJS', 'MySQL'],
        role: 'Projet DevPhantom, en équipe. J\'ai participé à la création à partir de zéro après un échange avec le client : conception de la base de données, développement du backend, préparation de l\'architecture du projet.',
        desc: 'Plateforme facilitant la gestion de flottes automobiles. Le client souhaitait une refonte de son site existant ; la partie frontend n\'a finalement pas été terminée, le client ayant cessé de répondre.',
        links: [],
        shots: [
          { file: 'infinitia-database-schema', alt: 'Schéma de la base de données conçu pour la plateforme' },
        ],
        accent: '#19e8ff',
      },
      {
        short: 'ALLSAB-MS',
        slug: 'allsab-ms',
        title: 'Allsab-MS',
        type: 'Intranet',
        category: 'Professionnel',
        pick: true,
        tech: ['PHP', 'Symfony', 'MySQL'],
        mainTech: ['PHP', 'Symfony', 'MySQL'],
        role: 'Projet DevPhantom, en équipe : l\'un des premiers projets que j\'ai repris en arrivant. Travail principalement côté backend : authentification, gestion des rôles, espace administrateur, gestion des factures, des travailleurs et des déplacements / trajets.',
        desc: 'Intranet spécialisé dans la mise à disposition de techniciens pour des opérations de maintenance spécialisées.',
        links: [
          { label: 'Voir le site', url: 'https://allsab-ms.com/' },
        ],
        shots: [
          { file: 'allsab-ms-admin', alt: 'Tableau de bord de l\'intranet : pointages, congés, remboursements, planning' },
        ],
        accent: '#8a3bff',
      },
      {
        short: 'HEXAGON',
        slug: 'hexagon',
        title: 'Hexagon',
        type: 'Plateforme Web',
        category: 'Professionnel',
        tech: ['PHP', 'Symfony', 'JavaScript', 'MySQL'],
        mainTech: ['PHP', 'Symfony', 'MySQL'],
        role: 'Projet DevPhantom, en équipe. Développement de plusieurs CRUD, de fonctionnalités liées à la communication interne, et participation à l\'évolution de la plateforme.',
        desc: 'Plateforme destinée à faciliter le travail opérationnel et la communication interne.',
        links: [],
        shots: [
          { file: 'hexagon-login', alt: 'Page de connexion de l\'intranet' },
          { file: 'hexagon-home', alt: 'Tableau de bord administrateur' },
        ],
        accent: '#ff2bb0',
      },
      {
        short: 'GEXP',
        slug: 'gexp',
        title: 'GEXP',
        type: 'Plateforme Web',
        category: 'Professionnel',
        tech: ['PHP', 'Symfony', 'MySQL'],
        mainTech: ['PHP', 'Symfony', 'MySQL'],
        role: 'Projet DevPhantom, en équipe. Développement de CRUD, génération de rapports, exports PDF, Excel et CSV.',
        desc: 'Plateforme destinée à faciliter la génération de rapports et la communication interne.',
        links: [],
        shots: [
          { file: 'gexp-dashboard', alt: 'Tableau de bord : chiffre d\'affaires, commandes et facturation' },
        ],
        accent: '#19e8ff',
      },
      {
        short: 'ILAMIRIA',
        slug: 'ilamiria',
        title: 'Ilamiria',
        type: 'Application Mobile',
        category: 'Professionnel',
        tech: ['React Native'],
        mainTech: ['React Native'],
        role: 'Projet interne DevPhantom, réalisé en équipe.',
        desc: 'Application mobile développée chez DevPhantom et publiée sur l\'App Store.',
        links: [
          { label: 'App Store', url: 'https://apps.apple.com/fr/app/ilamiria/id6749936753' },
        ],
        device: 'mobile',
        shots: [
          { file: 'ilamiria-onboarding-2', alt: 'Notification d\'un sujet tendance' },
          { file: 'ilamiria-onboarding-4', alt: 'Idées de contenu personnalisées par l\'IA' },
          { file: 'ilamiria-onboarding-1', alt: 'Présentation des alertes tendances' },
          { file: 'ilamiria-onboarding-3', alt: 'Présentation des idées générées par IA' },
        ],
        accent: '#8a3bff',
      },
      {
        short: 'BADN',
        slug: 'badn',
        title: 'BADN',
        type: 'Application Mobile',
        category: 'Professionnel',
        pick: true,
        tech: ['React Native', 'Node.js'],
        mainTech: ['React Native', 'Node.js'],
        role: 'Projet interne DevPhantom, en équipe. J\'étais principalement impliqué sur le développement backend.',
        desc: 'Application pour organiser des sorties entre amis : définition d\'un budget, choix d\'un lieu et d\'une date, répartition de ce que chacun apporte, et possibilité pour des personnes seules de rejoindre un groupe pour sortir avec d\'autres.',
        links: [],
        device: 'mobile',
        shots: [
          { file: 'badn-onboarding-1', alt: 'Suggestions de sorties' },
          { file: 'badn-onboarding-2', alt: 'Choix de la date par vote du groupe' },
          { file: 'badn-onboarding-3', alt: 'Sorties à venir' },
          { file: 'badn-contacts', alt: 'Contacts, groupes et amis' },
          { file: 'badn-profil', alt: 'Profil et paramètres' },
        ],
        accent: '#ff123d',
      },
      {
        short: 'ORLENA',
        slug: 'orlena',
        date: '10/2026',
        title: 'Orlena',
        type: 'Plateforme web',
        category: 'Personnel',
        pick: true,
        tech: ['React', 'TypeScript', 'Vite', 'Mantine', 'Hono', 'Cloudflare Workers', 'Cloudflare D1', 'Cloudflare R2', 'Durable Objects', 'WebSocket', 'Web Push', 'PWA', 'Vitest'],
        mainTech: ['React', 'TypeScript', 'Hono', 'Cloudflare Workers'],
        role: 'Projet personnel et bénévole, réalisé seul : conception, interface React, API sur Cloudflare Workers, base de données, tests et mise en ligne. L\'API, d\'abord écrite en Java / Spring Boot avec PostgreSQL, a été réécrite pour tourner entièrement chez Cloudflare, avec les mêmes adresses et les mêmes règles.',
        desc: 'Plateforme pour organiser et rejoindre des séances de révision du bac, en bibliothèque, à distance ou en mode hybride, pour que les lycéens profitent des connaissances de personnes qui maîtrisent les matières. Les lycéens (15 ans et plus) s\'inscrivent en un formulaire, filtrent le catalogue et réservent leur place en un clic, ou proposent une séance quand rien n\'est prévu. Les organisateurs, sur invitation, créent leurs séances, partagent des documents PDF et suivent les participants. Fiches de 526 lieux publics issus d\'OpenStreetMap, rappel la veille par notification, écrans mis à jour en direct, application installable et consultable hors ligne, export et suppression des données, administration des comptes, des lieux et des signalements.',
        links: [
          { label: 'Voir le projet', url: 'https://orlena.hitmind-pro.workers.dev/' },
        ],
        device: 'mobile',
        shots: [
          { file: 'orlena-seances', alt: 'Catalogue des séances de révision' },
          { file: 'orlena-seance', alt: 'Fiche d\'une séance : lieu, horaire, places libres' },
          { file: 'orlena-lieu', alt: 'Fiche d\'un lieu : affluence en temps réel, horaires, wifi' },
          { file: 'orlena-mes-seances', alt: 'Mes séances : les inscriptions du lycéen' },
        ],
        accent: '#ff2bb0',
      },
      {
        short: 'UGO',
        slug: 'ugo',
        date: '11/2026',
        title: 'Ugo',
        type: 'Application web',
        category: 'Personnel',
        pick: true,
        tech: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'PostgreSQL', 'Drizzle ORM', 'Zod', 'Neon', 'Cloudflare Workers', 'Workers AI', 'Vitest', 'Playwright'],
        mainTech: ['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'],
        role: 'Projet personnel, réalisé seul : conception, interface, base de données, espace commerçant, commandes en direct, lecture d\'ardoise par IA, gestion des fournées, notifications, démo en direct, protection contre les abus, tests automatisés et mise en ligne.',
        desc: 'Application web de menu en ligne et de commande à emporter pour les commerces de bouche (restaurant, boulangerie, snack), présentée avec une boulangerie fictive. Le client scanne un QR code ou ouvre un lien, consulte le menu (photos, prix, allergènes, produits épuisés), choisit son heure de retrait parmi les créneaux encore ouverts et paie sur place au retrait. Il reçoit un numéro court et une page de suivi qui affiche en direct quand sa commande est prête. Le commerçant reçoit les commandes sur un tableau mis à jour en direct, avec un signal sonore, et les fait passer de « Reçue » à « Récupérée ». Il gère seul son menu, ses horaires, ses jours de fermeture, son délai de préparation et le nombre de commandes par créneau, imprime une affiche avec QR code et consulte ses chiffres du jour et de la semaine. Pour créer son menu, il peut photographier son ardoise ou sa carte : un modèle de vision (Workers AI) en recopie les produits et les prix, et il relit et corrige tout avant l\'ajout. Pour chaque produit, il indique ses fournées (heure de sortie du four, quantité proposée en ligne) : le client ne voit que les heures de retrait où sa commande est possible, sans jamais prendre un produit déjà promis à une autre commande. En fin de journée, une remise anti-gaspi s\'applique d\'elle-même aux fournées du jour. Le client peut demander à être prévenu sur son téléphone quand sa commande est prête (notification Web Push, sans application ni SMS). Les créations de démo, commandes et connexions sont limitées par adresse IP. La démo en direct donne à chaque visiteur sa propre boulangerie fictive, sans inscription et effacée au bout de 24 heures : le téléphone du client et la tablette du commerçant s\'affichent côte à côte, et un QR code permet de commander depuis son propre téléphone.',
        links: [
          { label: 'Voir le projet', url: 'https://ugo.hitmind-pro.workers.dev/' },
        ],
        device: 'mobile',
        shots: [
          { file: 'ugo-menu', alt: 'Menu de la boulangerie de démo : photos, prix, allergènes et produit épuisé' },
          { file: 'ugo-demo', alt: 'Démo en direct : la commande passée côté client arrive sur la tablette du commerçant' },
          { file: 'ugo-ardoise', alt: 'Lecture d\'ardoise : les produits et les prix recopiés depuis la photo, à relire' },
          { file: 'ugo-fournees', alt: 'Fournées et anti-gaspi : heures de sortie du four, quantités, remise de fin de journée' },
          { file: 'ugo-panier', alt: 'Panier et choix de l\'heure de retrait parmi les créneaux libres' },
          { file: 'ugo-commandes', alt: 'Tableau des commandes du commerçant, mis à jour en direct' },
        ],
        accent: '#ff9a3c',
      },
      {
        short: 'HEARTH',
        slug: 'hearth',
        date: '10/2026',
        title: 'Hearth',
        type: 'Application SaaS',
        category: 'Personnel',
        pick: true,
        tech: ['Java 21', 'Spring Boot', 'PostgreSQL', 'Flyway', 'RabbitMQ', 'Angular', 'TypeScript', 'Docker', 'Testcontainers', 'Playwright', 'Vitest', 'Prometheus', 'Grafana', 'Kubernetes', 'Terraform'],
        mainTech: ['Java 21', 'Spring Boot', 'Angular', 'PostgreSQL'],
        role: 'Projet personnel, réalisé seul : cadrage produit, architecture, API en Java / Spring Boot, service d\'envoi séparé, interface Angular, tests, conteneurisation et supervision. L\'application fonctionne de bout en bout en local ; le déploiement sur Kubernetes et AWS est préparé, mais le projet n\'est pas encore en ligne.',
        desc: 'Outil pour aider les commerces indépendants (librairie, boutique de matériel d\'art, caviste…) à savoir quels clients relancer, quand les contacter et quel message leur envoyer. Le commerçant importe ses clients et ses achats depuis un fichier CSV : il voit un aperçu ligne par ligne avant de valider, et les doublons sont repérés. Il crée ensuite des groupes de clients à partir de critères simples (inactifs depuis plusieurs mois, nombre d\'achats, montant dépensé, date de la dernière relance) et l\'application affiche, pour chaque client, la raison de sa présence dans la liste. Il rédige un e-mail personnalisé (prénom, nom, boutique), voit qui sera exclu et pourquoi, puis valide lui-même l\'envoi et suit les résultats. Le consentement est intégré au parcours : un e-mail importé ne vaut pas accord, la désinscription se fait en un clic, et les données d\'un client peuvent être exportées ou effacées (RGPD). Plusieurs boutiques partagent la plateforme, chacune isolée des autres, avec un rôle propriétaire et un rôle membre. Côté technique : architecture hexagonale en 4 modules vérifiée par ArchUnit, envoi fiable par transactional outbox et RabbitMQ (nouvelles tentatives, file des messages en échec, pas de double envoi), isolation des boutiques à trois niveaux (code, requêtes SQL, contraintes en base), 221 tests backend, 31 tests frontend et des parcours Playwright sur ordinateur et mobile.',
        status: 'Pas encore en ligne',
        links: [],
        shots: [
          { file: 'hearth-dashboard', alt: 'Tableau de bord : qui relancer et dernières campagnes' },
          { file: 'hearth-segment', alt: 'Clients à reconquérir, avec la raison pour chacun' },
          { file: 'hearth-campagne', alt: 'Vérification avant envoi : destinataires et clients exclus' },
          { file: 'hearth-client', alt: 'Fiche client : achats, consentement, export des données' },
        ],
        accent: '#ff123d',
      },
      {
        short: 'KÉDOUGOU',
        slug: 'wild-kedougou',
        date: '05/2026',
        title: 'Wild Kédougou Experience',
        type: 'Plateforme de réservation',
        category: 'Personnel',
        pick: true,
        tech: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Supabase', 'Google Calendar API', 'Brevo', 'Cloudflare Workers', 'PWA', 'SEO'],
        mainTech: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase'],
        role: 'Projet personnel : conception et développement complets (frontend, backend serverless, intégrations).',
        desc: 'Site / plateforme de réservation pour une activité touristique au Sénégal : présentation de l\'activité, réservation, gestion des disponibilités, intégration calendrier, notifications e-mail, interface responsive et optimisation SEO / données structurées.',
        links: [
          { label: 'Voir le projet', url: 'https://wild-kedougou-experience.hitmind-pro.workers.dev/' },
        ],
        shots: [
          { file: 'wild-kedougou-home', alt: 'Page d\'accueil' },
          { file: 'wild-kedougou-reserver', alt: 'Formulaire de réservation' },
        ],
        accent: '#19e8ff',
      },
      {
        short: 'POOL PARTY',
        slug: 'pool-party',
        date: '08/2026',
        title: 'Pool Party Experience',
        type: 'Site vitrine WordPress',
        category: 'Personnel',
        tech: ['WordPress', 'PHP', 'CSS'],
        mainTech: ['WordPress'],
        role: 'Projet en cours, réalisé pour un ami : création et intégration d\'un site vitrine WordPress.',
        desc: 'Site vitrine WordPress. Projet en cours : ni livré ni terminé à ce jour.',
        status: 'En cours',
        links: [
          { label: 'Voir le site', url: 'https://poolparty-experience.fr/' },
        ],
        accent: '#ff2bb0',
      },
      {
        short: 'ISLAAH',
        slug: 'islaah',
        date: '06/2025',
        title: 'ISLAAH',
        type: 'Application Mobile',
        category: 'Personnel',
        pick: true,
        tech: ['React Native', 'Symfony', 'MySQL', 'Node.js', 'Socket.io', 'Redis', 'Cloudflare', 'Render', 'Expo'],
        mainTech: ['React Native', 'Expo', 'Symfony', 'MySQL'],
        role: 'Projet personnel, conception et développement complet : app mobile, API et mise en production.',
        desc: 'Teste ta connaissance du Coran : application mobile pour s\'entraîner à reconnaître les versets, avec écoute de récitations, plusieurs modes de quiz et suivi de progression juz par juz. On peut aussi lire le Mushaf complet avec la récitation verset par verset, ajouter des amis et les défier en duel 1v1 en temps réel. Disponible sur l\'App Store.',
        links: [
          { label: 'Télécharger', url: 'https://apps.apple.com/us/app/islaah/id6758726142' },
        ],
        device: 'mobile',
        shots: [
          { file: 'islaah-home', alt: 'Accueil : les modes d\'entraînement' },
          { file: 'islaah-quiz', alt: 'Quiz audio : écouter un verset et retrouver la sourate' },
          { file: 'islaah-ranks', alt: 'Maîtrise juz par juz, avec des rangs de E à S' },
          { file: 'islaah-duel', alt: 'Historique des duels 1v1 en temps réel' },
          { file: 'islaah-mushaf', alt: 'Lecture du Mushaf complet' },
          { file: 'islaah-friends', alt: 'Liste d\'amis et défis' },
        ],
        accent: '#8a3bff',
      },
      {
        short: 'PROSPECTLY',
        slug: 'prospectly',
        date: '09/2025',
        title: 'Plateforme de recherche de prospects',
        type: 'Projet personnel',
        category: 'Personnel',
        tech: ['Node.js', 'Railway', 'HTML', 'CSS', 'JavaScript', 'NoSQL'],
        mainTech: ['Node.js', 'JavaScript'],
        role: 'Projet personnel : idée, conception et développement réalisés seul.',
        desc: 'Plateforme permettant de rechercher une enseigne qui a besoin d\'un site web ou d\'une mise à jour.',
        links: [
          { label: 'Accéder', url: 'https://prospectly.hitmind-pro.workers.dev/' },
        ],
        shots: [
          { file: 'prospectly-search', alt: 'Recherche d\'enseignes : fiche d\'un commerce' },
        ],
        accent: '#ff123d',
      },
      {
        short: 'TOURNÉE',
        slug: 'tournee',
        date: '11/2026',
        title: 'Tournée',
        type: 'Application installable',
        category: 'Personnel',
        tech: ['Next.js', 'React', 'TypeScript', 'Tailwind CSS', 'shadcn/ui', 'PostgreSQL', 'Prisma', 'Supabase', 'Cloudflare Workers', 'Cloudflare R2', 'Tesseract.js', 'pdf.js', 'pdf-lib', 'Leaflet', 'OpenStreetMap', 'OSRM', 'Zod', 'PWA', 'Web Push'],
        mainTech: ['Next.js', 'TypeScript', 'PostgreSQL', 'PWA'],
        role: 'Projet personnel, réalisé seul : conception, interface mobile, base de données, lecture des fiches dans le navigateur, carte et calcul de tournée, agenda et notifications, protection des données et mise en ligne.',
        desc: 'Application pour les enquêteurs qui interrogent des ménages à domicile, dans le cadre d\'enquêtes de mobilité en Île-de-France (accès privé, sur connexion). Elle s\'installe sur le téléphone et s\'ouvre en plein écran. Les fiches papier des ménages sont photographiées (coins repérés, fiche redressée) ou importées en PDF, JPG ou PNG, puis lues automatiquement dans le navigateur avec Tesseract : le nom, les téléphones, l\'adresse et l\'identifiant remplissent la fiche, et une fiche déjà scannée est repérée. Les ménages sont classés par priorité (avec numéro d\'abord, puis du plus proche au plus éloigné), avec un statut en un geste (à traiter, appelé, traité, refus, absent, à recontacter…), le nombre de passages déjà tentés, l\'appel ou le SMS pré-rédigé en un appui et le code résultat de la fiche. Sur la carte, chaque ménage prend la couleur de son statut, et la tournée du jour est calculée selon les durées de trajet réelles à pied, à vélo ou en voiture (OSRM), avec des liens Google Maps et Waze. Un agenda garde les rendez-vous et les rappels pris avec les ménages, avec une notification sur le téléphone (Web Push), et un bilan regroupe les enquêtes par code résultat. Côté données : documents dans un espace de stockage privé en Europe, lecture des fiches faite sur l\'appareil (aucun document envoyé à un service de lecture ou d\'IA), seules les adresses et coordonnées partent vers le géocodage et le calcul d\'itinéraire, contrôle d\'accès à chaque page et chaque action, limitation des tentatives de connexion.',
        status: 'Accès privé',
        links: [],
        device: 'mobile',
        shots: [
          { file: 'tournee-itineraire', alt: 'Carte des ménages, colorés selon leur statut, autour du point de départ' },
          { file: 'tournee-menages', alt: 'Ménages par ordre de priorité : téléphone, adresse, étage, passages tentés et rappel' },
          { file: 'tournee-fiche', alt: 'Fiche d\'un ménage : statut en un geste, code résultat et personnes à contacter' },
          { file: 'tournee-agenda', alt: 'Agenda des rendez-vous et rappels pris avec les ménages' },
          { file: 'tournee-scanner', alt: 'Scanner des fiches : photo depuis le téléphone ou import de fichiers' },
        ],
        accent: '#2f5bd3',
      },
      {
        short: 'SKYWALK',
        slug: 'skywalk',
        date: '01/2025',
        title: 'SkyWalk',
        type: 'Plateforme Web',
        category: 'Personnel',
        pick: true,
        tech: ['React', 'TypeScript', 'Vite', 'Tailwind', 'React Query', 'i18next', 'NestJS', 'PostgreSQL', 'TypeORM', 'JWT', 'OpenAI API', 'Jest', 'Vitest', 'Playwright', 'Docker', 'Nginx', 'GitHub Actions', 'GitLab CI'],
        mainTech: ['React', 'TypeScript', 'NestJS', 'PostgreSQL'],
        role: 'Projet personnel que je mène seul sur toute la chaîne. Démarré à plusieurs à l\'ETNA, je l\'ai repris et poursuivi seul, avec l\'aide ponctuelle de camarades, et j\'en ai réalisé l\'essentiel : conception et architecture du monorepo, frontend React, API REST NestJS, modèle de données et migrations PostgreSQL, authentification JWT, fonctionnalités métier, tests unitaires et de bout en bout, documentation, conteneurisation Docker et pipeline d\'intégration continue.',
        desc: 'Plateforme web full-stack qui accompagne un projet d\'expatriation de bout en bout, en français et en anglais. Partir à l\'étranger oblige à croiser des informations dispersées (visa, démarches, budget, emploi) : SkyWalk les réunit. Après un onboarding, l\'utilisateur crée son projet et obtient une checklist personnalisée avec suivi des démarches et rappels d\'échéance, explore les destinations sur une carte du monde, compare le coût de la vie entre villes, consulte des offres d\'emploi et échange avec la communauté : forum, messagerie privée, buddies et experts vérifiés. Côté technique : API REST NestJS documentée avec Swagger, recherche full-text PostgreSQL, forum modéré par filtre local et modération OpenAI, liens gouvernementaux officiels trouvés par recherche web, classés par un LLM puis validés par un administrateur, coffre-fort documentaire chiffré, dashboard à widgets réorganisables, back-office d\'administration et données externes (Adzuna, REST Countries, OCDE).',
        links: [
          { label: 'Accéder', url: 'https://skywalk-chi.vercel.app/' },
        ],
        shots: [
          { file: 'skywalk-home-logged-out', alt: 'Page d\'accueil' },
          { file: 'skywalk-home', alt: 'Tableau de bord' },
          { file: 'skywalk-search-destination', alt: 'Exploration des destinations' },
          { file: 'skywalk-create-project', alt: 'Création d\'un projet d\'expatriation' },
        ],
        accent: '#ff2bb0',
      },
      {
        short: 'CROWDIN',
        slug: 'crowdin',
        date: '08/2026',
        title: 'Crowdin (clone)',
        type: 'Plateforme de localisation',
        category: 'Scolaire',
        tech: ['Symfony 7', 'PHP 8', 'Doctrine ORM', 'PostgreSQL', 'Twig', 'Docker', 'Bootstrap'],
        mainTech: ['Symfony 7', 'PHP 8', 'PostgreSQL'],
        role: 'Projet scolaire ETNA réalisé en binôme (déc. 2024 – janv. 2025) ; j\'ai porté la majeure partie du développement : modélisation Doctrine et migrations, CRUD projets / langues / sources / traductions, import et export CSV, verrouillage des chaînes sources, inscription avec vérification d\'e-mail, contrôle d\'accès par voter.',
        desc: 'Reproduction de Crowdin : plateforme collaborative de gestion de traductions (localisation). Un propriétaire crée un projet avec une langue source et plusieurs langues cibles, y ajoute des chaînes à traduire à la main ou par import CSV en masse, puis les traducteurs produisent et suivent les traductions par langue. Comptes avec vérification d\'e-mail, profils (langues parlées, statut traducteur), verrouillage des chaînes sources (seul le propriétaire modifie une source verrouillée), statuts de traduction, export CSV, pagination et contrôle d\'accès par rôles.',
        links: [],
        shots: [
          { file: 'crowdin-home', alt: 'Page d\'accueil' },
          { file: 'crowdin-dashboard', alt: 'Tableau de bord : projets et avancement des traductions' },
        ],
        accent: '#8a3bff',
      },
    ],
  },
};

// Lecture côté Node (scripts/build-classic.mjs), sans effet dans le navigateur.
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SECTIONS, CATEGORY_ACCENT };
}
