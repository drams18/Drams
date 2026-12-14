/* ══════════════════════════════════════════════════════
   BUILD-SITE.MJS : Génère le site (développeur web freelance) à partir
   des données, sans dépendance :
     js/museum.js        profil, contact, activité, projets (+ textes clients)
     js/tarifs-data.js   grille tarifaire (prix, offres principales)

     npm run content      (ou : node scripts/build-site.mjs)
     npm run build        (content + sitemap + vite build)

   Pages ÉCRITES EN ENTIER ici (ne pas les éditer à la main) :
     index.html                 /                        accueil (landing)
     realisations.html          /realisations            réalisations
     realisations/<slug>.html   /realisations/<slug>     un projet
     tarifs.html                /tarifs                  tarifs
     a-propos.html              /a-propos                à propos
     contact.html               /contact                 contact
     rendez-vous.html           /rendez-vous             réserver un appel (js/rendez-vous.js)
     devis.html                 /devis                   demande de devis (js/devis.js)
     avis.html                  /avis                    avis Google (js/reviews.js)
     mentions-legales.html      /mentions-legales
     confidentialite.html       /confidentialite
     404.html
   Le mode aventure (aventure.html, construire-projet.html) n'est pas
   généré ici.

   Règles : chaque page est complète sans JavaScript et sans animation
   (les effets de css/fx.css + js/fx.js ne masquent rien sans JS, ni si le
   visiteur demande moins de mouvement), un seul <h1>, un titre
   et une description propres. Rien n'est inventé : un texte manquant
   reste [À COMPLÉTER] dans les données.
   ══════════════════════════════════════════════════════ */

import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { SECTIONS } = require('../js/museum.js');
const T = require('../js/tarifs-data.js');
// Fiche Google : lien unique dans js/reviews.js.
const { REVIEW_URL, PROFILE_URL } = require('../js/reviews.js');

// Adresse publique (canonique) du site. À changer ici, dans robots.txt et
// scripts/sitemap.mjs si le domaine change.
const SITE_URL = 'https://arphandrame.fr/';

// ── Helpers ────────────────────────────────────────────
const esc = (v) => String(v ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const icon = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${id}"/></svg>`;
const slugify = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const ext = (url, label, cls = 'btn btn--ghost') =>
  `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${label}${icon('external', 'ico ico--xs')}</a>`;

// Titre découpé mot à mot (entrée floue animée par css/fx.css) ; le texte
// lu reste la phrase entière.
const bw = (s) => esc(s).split(' ').map((w, i) => `<span class="bw" style="--i:${i}">${w}</span>`).join(' ');

// Dimensions d'un webp (en-tête VP8 / VP8L / VP8X) : réserve la place de
// l'image avant son chargement.
function webpSize(file) {
  const b = readFileSync(join(ROOT, file));
  const k = b.toString('latin1', 12, 16);
  if (k === 'VP8 ') return { w: b.readUInt16LE(26) & 0x3fff, h: b.readUInt16LE(28) & 0x3fff };
  if (k === 'VP8L') { const v = b.readUInt32LE(21); return { w: (v & 0x3fff) + 1, h: ((v >>> 14) & 0x3fff) + 1 }; }
  if (k === 'VP8X') return { w: 1 + b.readUIntLE(24, 3), h: 1 + b.readUIntLE(27, 3) };
  return null;
}

// ── Données ────────────────────────────────────────────
const profile  = SECTIONS.profile;
const bio      = profile.bio;
const steps    = SECTIONS.parcours.steps;
const projects = SECTIONS.projets.items;
const contact  = SECTIONS.contact;
const biz      = SECTIONS.business;

// « Arphan DRAME » → « Arphan Drame ».
const NAME = bio.name.replace(/\b(\p{Lu})(\p{Lu}+)\b/gu, (m, a, b) => a + b.toLowerCase());
const JOB = 'Développeur web freelance';
const AREA = biz.area;
// Variantes du métier, affichées au survol du nom (barre du haut, js/fx.js).
const JOB_ALT = ['Créateur de sites web', `Développeur web · ${AREA}`, 'Sites et outils sur mesure'];

const TEL_LOCAL = contact.phone;                                   // 07 67 31 84 26
const TEL_INTL  = '+33' + contact.phone.replace(/\D/g, '').replace(/^0/, '');
const TEL_HREF  = `tel:${TEL_INTL}`;
// Prise de rendez-vous téléphonique (page /rendez-vous, js/rendez-vous.js).
const RDV_HREF  = '/rendez-vous';
const MAIL_HREF = `mailto:${contact.email}`;
const IG_URL    = contact.instagram;
const IG_HANDLE = '@' + IG_URL.replace(/\/+$/, '').split('/').pop();
const LINKEDIN  = contact.links.find(l => /linkedin/i.test(l.label)).url;
const GITHUB    = contact.links.find(l => /github/i.test(l.label)).url;
const TIKTOK    = contact.tiktok || '';
const CV_URL    = '/assets/CV.pdf';
const PHOTO     = existsSync(join(ROOT, 'assets/img/arphan-drame.webp')) ? '/assets/img/arphan-drame.webp' : null;
const GOOGLE_PROFILE = PROFILE_URL && PROFILE_URL !== REVIEW_URL ? PROFILE_URL : '';
// Image de partage : l'adresse change avec le fichier (?v=empreinte), sinon le
// cache (Cloudflare, 7 jours ; Facebook, messageries…) garde l'ancienne image.
const OG_IMAGE = `${SITE_URL}assets/img/og.jpg?v=${createHash('sha1').update(readFileSync(join(ROOT, 'assets/img/og.jpg'))).digest('hex').slice(0, 8)}`;

// ── Tarifs ─────────────────────────────────────────────
const serviceByName = (name) => {
  const s = T.SERVICES.find(x => x.name === name);
  if (!s) throw new Error(`tarifs-data : prestation introuvable, ${name}`);
  return s;
};
const svcId = (s) => slugify(s.name);
// « à partir de 150 € » (+ « / mois »…)
const priceText = (s) => `${s.from ? 'à partir de ' : ''}${s.price}${s.unit ? ` ${s.unit}` : ''}`;
const priceHtml = (s) => `${s.from ? '<span class="price__from">à partir de</span> ' : ''}<span class="price__amount">${esc(s.price)}</span>${s.unit ? ` <span class="price__unit">${esc(s.unit)}</span>` : ''}`;
const euros = (s) => parseInt(s.price.replace(/\D/g, ''), 10);
const offers = T.MAIN_OFFERS.map(o => ({ ...o, svc: serviceByName(o.service) }));
const offer = (id) => offers.find(o => o.id === id);
const careOffers = T.CARE_OFFERS.map(o => ({ ...o, svc: serviceByName(o.service) }));
// Les 3 packs : prix = somme des prestations comprises (SERVICES),
// forfaits seulement, et chaque pack plus cher que le précédent.
const packs = T.PACKS.map((p, i) => {
  const list = p.services.map(serviceByName);
  const bad = list.find(s => s.unit);
  if (bad) throw new Error(`tarifs-data : pack ${p.id}, « ${bad.name} » n’est pas un forfait`);
  const eur = list.reduce((a, s) => a + euros(s), 0);
  const amount = `${String(eur).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} €`;
  return { ...p, list, eur, amount, n: i + 1 };
  });
packs.forEach((p, i) => { if (i && p.eur <= packs[i - 1].eur) throw new Error(`tarifs-data : le pack ${p.id} doit coûter plus que ${packs[i - 1].id}`); });
const maintenance = serviceByName('Maintenance');
const depannage = serviceByName('Intervention / dépannage');
const refonte = serviceByName('Refonte de site');

// ── Projets ────────────────────────────────────────────
const CASES = SECTIONS.projets.cases;
const bySlug = (s) => {
  const p = projects.find(x => x.slug === s);
  if (!p) throw new Error(`museum.js : projet introuvable, ${s}`);
  return p;
};
// Groupes de la page Réalisations (un carrousel chacun). Seuls leurs projets
// sont publiés sur le site, dans cet ordre.
const GROUPS = SECTIONS.projets.groups.map(g => ({ ...g, items: g.slugs.map(bySlug) }));
if (GROUPS.length > 3) throw new Error('museum.js : 3 groupes de projets au plus');
const ordered  = GROUPS.flatMap(g => g.items);
const featured = SECTIONS.projets.featured.map(bySlug);
for (const p of featured) if (!ordered.includes(p)) throw new Error(`museum.js : ${p.slug} est à la une mais dans aucun groupe`);
for (const p of ordered) if (!CASES[p.slug]) throw new Error(`museum.js : texte client manquant pour ${p.slug}`);
const caseOf = (p) => CASES[p.slug];
const projectUrl = (p) => `/realisations/${p.slug}`;

// Captures publiées : seules celles dont le webp existe.
const shotsOf = (p) => (p.shots || [])
  .map(s => ({ src: `/assets/img/projets/${s.file}.webp`, alt: s.alt || '', size: null }))
  .filter(s => existsSync(join(ROOT, s.src.slice(1))))
  .map(s => ({ ...s, size: webpSize(s.src.slice(1)) }));
const coverOf = (p) => {
  const f = `assets/img/projets/${p.slug}.webp`;
  return shotsOf(p).length && existsSync(join(ROOT, f)) ? { src: '/' + f, size: webpSize(f) } : null;
};
// Lien public : site en ligne ou App Store.
function linkOf(p) {
  const l = (p.links || [])[0];
  if (!l) return null;
  return /apps\.apple\.com/.test(l.url)
    ? { url: l.url, label: 'Voir sur l’App Store' }
    : { url: l.url, label: p.status ? 'Voir le site (en cours)' : 'Voir le site en ligne' };
}

// Maquette : téléphone pour une app, navigateur pour un site.
function mockup(p, { shot = 0, eager = false, sizes = '(max-width: 760px) 92vw, 560px', count = 1 } = {}) {
  const shots = shotsOf(p);
  if (!shots.length) {
    return `<div class="mock mock--none" aria-hidden="true"><span>${esc(p.title)}</span></div>`;
  }
  const load = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  if (p.device === 'mobile') {
    const list = shots.slice(shot, shot + count);
    return `<div class="mocks mocks--${list.length}">${list.map(s => `
              <figure class="mock mock--phone"><img src="${s.src}" alt="${esc(s.alt)}" width="${s.size.w}" height="${s.size.h}" ${load} decoding="async"></figure>`).join('')}
            </div>`;
  }
  const s = shots[shot];
  const cover = shot === 0 ? coverOf(p) : null;
  const host = (p.links || [])[0] ? new URL(p.links[0].url).host.replace(/^www\./, '') : '';
  return `<figure class="mock mock--browser">
              <div class="mock__bar" aria-hidden="true"><i></i><i></i><i></i>${host ? `<span>${esc(host)}</span>` : ''}</div>
              <img src="${s.src}"${cover ? ` srcset="${cover.src} ${cover.size.w}w, ${s.src} ${s.size.w}w" sizes="${sizes}"` : ''} alt="${esc(s.alt)}" width="${s.size.w}" height="${s.size.h}" ${load} decoding="async">
            </figure>`;
}

// ── Pages ──────────────────────────────────────────────
const NAV = [
  { key: 'realisations', href: '/realisations', label: 'Réalisations' },
  { key: 'tarifs',       href: '/tarifs',       label: 'Tarifs' },
  { key: 'a-propos',     href: '/a-propos',     label: 'À propos' },
  { key: 'contact',      href: '/contact',      label: 'Contact' },
];

const SPRITE = `
  <svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
    <symbol id="i-back" viewBox="0 0 24 24"><path d="M19 12H6M11 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
    <symbol id="i-external" viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
    <symbol id="i-phone" viewBox="0 0 24 24"><path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
    <symbol id="i-mail" viewBox="0 0 24 24"><path d="M3 5h18v14H3zM3 6l9 7 9-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
    <symbol id="i-instagram" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.3" cy="6.7" r="1.2" fill="currentColor"/></symbol>
    <symbol id="i-linkedin" viewBox="0 0 24 24"><path d="M4 3a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM3 9h3v12H3zM9 9h3v1.7c.5-.9 1.7-1.9 3.5-1.9 3.2 0 3.5 2.1 3.5 4.8V21h-3v-6.5c0-1.5 0-3.3-2-3.3s-2.3 1.6-2.3 3.2V21H9z" fill="currentColor"/></symbol>
    <symbol id="i-github" viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.4 1.1 2.9.8.1-.7.4-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.8 1a9.6 9.6 0 0 1 5 0c1.9-1.3 2.8-1 2.8-1 .5 1.4.2 2.4.1 2.7a3.9 3.9 0 0 1 1 2.7c0 3.9-2.4 4.7-4.6 5 .4.3.7.9.7 1.9V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z" fill="currentColor"/></symbol>
    <symbol id="i-tiktok" viewBox="0 0 24 24"><path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.5 2.3 4 5 4.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
    <symbol id="i-menu" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="1.8"/></symbol>
    <symbol id="i-close" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
    <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2"/></symbol>
    <symbol id="i-chevron" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
    <symbol id="i-gamepad" viewBox="0 0 24 24"><path d="M4 8h16l2 9h-5l-2-3H9l-2 3H2zM7 10v4M5 12h4" fill="none" stroke="currentColor" stroke-width="1.8"/><rect x="15" y="10.5" width="2" height="2" fill="currentColor"/></symbol>
    <symbol id="i-download" viewBox="0 0 24 24"><path d="M12 3v12M7 10l5 5 5-5M4 20h16" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
    <symbol id="i-search" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m20 20-4-4" stroke="currentColor" stroke-width="1.8"/></symbol>
    <symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="10" r="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
    <symbol id="i-chat" viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M8 9.5h8M8 12.5h5" stroke="currentColor" stroke-width="1.8"/></symbol>
    <symbol id="i-mobile" viewBox="0 0 24 24"><rect x="6.5" y="2.5" width="11" height="19" rx="2.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M10.5 18.5h3" stroke="currentColor" stroke-width="1.8"/></symbol>
    <symbol id="i-doc" viewBox="0 0 24 24"><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
    <symbol id="i-page" viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M8 8h8M8 12h8M8 16h5" stroke="currentColor" stroke-width="1.8"/></symbol>
    <symbol id="i-site" viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 9h18" stroke="currentColor" stroke-width="1.8"/><circle cx="6.5" cy="6.5" r=".9" fill="currentColor"/><circle cx="9.3" cy="6.5" r=".9" fill="currentColor"/></symbol>
    <symbol id="i-calendar" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 10h18M8 3v4M16 3v4" stroke="currentColor" stroke-width="1.8"/><path d="m9 15 2 2 4-4" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
    <symbol id="i-bag" viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6zM9 8V6a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
    <symbol id="i-grid" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></g></symbol>
    <symbol id="i-move" viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M9 6l3-3 3 3M9 18l3 3 3-3M6 9l-3 3 3 3M18 9l3 3-3 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-bolt" viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
    <symbol id="i-code" viewBox="0 0 24 24"><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-cube" viewBox="0 0 24 24"><path d="M12 2.8 20 7.3v9.4l-8 4.5-8-4.5V7.3zM4 7.3l8 4.5 8-4.5M12 11.8v9.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
    <symbol id="i-spark" viewBox="0 0 24 24"><path d="M11 3c.6 4.6 2.4 6.4 7 7-4.6.6-6.4 2.4-7 7-.6-4.6-2.4-6.4-7-7 4.6-.6 6.4-2.4 7-7zM19 15c.3 1.7 1 2.4 2.6 2.6-1.7.3-2.4 1-2.6 2.6-.3-1.7-1-2.4-2.6-2.6 1.7-.3 2.4-1 2.6-2.6z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>
    <symbol id="i-server" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3.5" y="4" width="17" height="7" rx="1.8"/><rect x="3.5" y="13" width="17" height="7" rx="1.8"/></g><circle cx="7.5" cy="7.5" r="1.1" fill="currentColor"/><circle cx="7.5" cy="16.5" r="1.1" fill="currentColor"/></symbol>
    <symbol id="i-palette" viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0 0 18c1.3 0 2-.9 2-1.9 0-1.4-1.2-1.7-1.2-2.9 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10" cy="7" r="1.2" fill="currentColor"/><circle cx="14.6" cy="7" r="1.2" fill="currentColor"/></symbol>
    <symbol id="i-compass" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m15.5 8.5-2 5-5 2 2-5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></symbol>
    <symbol id="i-chart" viewBox="0 0 24 24"><path d="M4 4v16h16M8.5 16v-4M12.5 16V8M16.5 16v-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
    <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3 4.5 6v6c0 4.4 3.2 7.6 7.5 9 4.3-1.4 7.5-4.6 7.5-9V6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m8.8 12.2 2.2 2.2 4.2-4.4" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
    <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
    <symbol id="i-up" viewBox="0 0 24 24"><path d="M12 19V6M6 11l6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.8"/></symbol>
  </svg>`;

function topbar(current) {
  const nav = NAV.map(n => `<a href="${n.href}"${n.key === current ? ' aria-current="page"' : ''}>${n.label}</a>`).join('\n        ');
  return `
  <header class="topbar">
    <div class="topbar__inner">
      <a class="brand" href="/"${current === 'home' ? ' aria-current="page"' : ''}><img class="brand__logo" src="/assets/img/logo.svg" alt="" width="30" height="30"><span class="brand__txt"><span class="brand__name">${esc(NAME)}</span><span class="brand__job" data-alt="${esc(JOB_ALT.join('|'))}">${JOB}</span></span></a>
      <nav class="nav" id="site-nav" aria-label="Pages du site">
        ${nav}
        <a class="btn btn--cta btn--lg nav__cta" href="/devis">Demander un devis gratuit${icon('arrow')}</a>
      </nav>
      <div class="topbar__actions">
        <a class="btn btn--cta btn--sm topbar__cta" href="/devis"${current === 'devis' ? ' aria-current="page"' : ''}>Demander un devis</a>
        <button type="button" class="icon-btn nav-toggle" aria-controls="site-nav" aria-expanded="false" aria-label="Ouvrir le menu">
          ${icon('menu')}
        </button>
      </div>
    </div>
  </header>`;
}

// Barre fixe en bas de l'écran sur téléphone : les trois gestes qui
// comptent. Masquée sur ordinateur (le devis est dans la barre du haut).
function callbar(current) {
  return `
  <nav class="callbar" aria-label="Me contacter">
    <a class="callbar__a" href="${TEL_HREF}">${icon('phone')}<span>Appeler</span></a>
    <a class="callbar__a" href="${RDV_HREF}"${current === 'rendez-vous' ? ' aria-current="page"' : ''}>${icon('calendar')}<span>Rendez-vous</span></a>
    <a class="callbar__a callbar__a--cta" href="/devis"${current === 'devis' ? ' aria-current="page"' : ''}>${icon('doc')}<span>Devis<span class="callbar__long"> gratuit</span></span></a>
  </nav>`;
}

function footer() {
  const socials = [
    { href: IG_URL, ic: 'instagram', label: `Instagram ${IG_HANDLE}` },
    TIKTOK && { href: TIKTOK, ic: 'tiktok', label: 'TikTok' },
    { href: LINKEDIN, ic: 'linkedin', label: 'LinkedIn' },
    { href: GITHUB, ic: 'github', label: 'GitHub' },
  ].filter(Boolean);
  return `
  <div class="wrap review-slot" data-review-slot hidden></div>
  <footer class="foot">
    <div class="wrap foot__grid">
      <div class="foot__id">
        <a class="brand" href="/"><img class="brand__logo" src="/assets/img/logo.svg" alt="" width="30" height="30" loading="lazy"><span class="brand__txt"><span class="brand__name">${esc(NAME)}</span><span class="brand__job">${JOB} · ${AREA}</span></span></a>
        <p>Des sites et des outils pour les commerces, artisans et indépendants d’${AREA}.</p>
        <p class="foot__now js-only"><span class="pulse" aria-hidden="true"></span><span>${AREA}, il est <time data-clock>--:--</time></span><span class="foot__sep" aria-hidden="true">·</span><span>Réponse sous 48 h</span></p>
        <ul class="foot__socials" aria-label="Réseaux">${socials.map(s => `
          <li><a class="icon-btn" href="${esc(s.href)}" target="_blank" rel="noopener" aria-label="${esc(s.label)}" title="${esc(s.label)}">${icon(s.ic)}</a></li>`).join('')}
        </ul>
      </div>
      <nav class="foot__col" aria-label="Pages">
        <p class="foot__t">Pages</p>
        <a href="/realisations">Réalisations</a>
        <a href="/tarifs">Tarifs</a>
        <a href="/a-propos">À propos</a>
        <a href="/contact">Contact</a>
        <a href="/devis">Demander un devis</a>
      </nav>
      <nav class="foot__col foot__col--svc" aria-label="Services">
        <p class="foot__t">Services</p>${SERVICE_PAGES.map(sp => `
        <a href="/${sp.slug}">${esc(sp.h1.replace(/ à \S+$/, '').replace(/ et fiche Google$/, ''))}</a>`).join('')}
      </nav>
      <div class="foot__col foot__col--wide">
        <p class="foot__t">Contact</p>
        <a href="${TEL_HREF}">${esc(TEL_LOCAL)}</a>
        <a href="${RDV_HREF}">Prendre rendez-vous</a>
        <a href="${MAIL_HREF}">${esc(contact.email)}</a>
        <a href="${esc(IG_URL)}" target="_blank" rel="noopener">Instagram ${esc(IG_HANDLE)}</a>
      </div>
      <nav class="foot__col" aria-label="Plus">
        <p class="foot__t">Plus</p>
        <a href="/aventure" data-switch-adventure>Mode aventure</a>
        <a href="/avis" data-review-entry hidden>Avis Google</a>
        <a href="/mentions-legales">Mentions légales</a>
        <a href="/confidentialite">Confidentialité</a>
        <a href="#cookies" role="button" data-consent-open>Cookies</a>
      </nav>
    </div>
    <div class="wrap foot__legal">
      <p>© ${new Date().getFullYear()} ${esc(NAME)} · Entrepreneur individuel · SIRET ${esc(biz.siret)} · ${esc(biz.vat)} · ${PRO_ONLY}</p>
    </div>
  </footer>`;
}

// ── JSON-LD ────────────────────────────────────────────
const BUSINESS_ID = `${SITE_URL}#business`;
const PERSON_ID   = `${SITE_URL}#person`;
const WEBSITE_ID  = `${SITE_URL}#website`;
// Pas de vente aux particuliers (choix d'Arphan, 30/10/2026) : pas de
// médiateur de la consommation à désigner.
const PRO_ONLY = 'Prestations réservées aux professionnels';
const PRO_WHO = 'commerces, artisans, indépendants, entreprises et associations';
const SAME_AS = [IG_URL, LINKEDIN, GITHUB, TIKTOK, contact.facebook, GOOGLE_PROFILE].filter(Boolean);

function clean(v) {
  if (Array.isArray(v)) return v.map(clean).filter(x => x != null);
  if (v && typeof v === 'object') {
    const o = {};
    for (const [k, x] of Object.entries(v)) { const c = clean(x); if (c != null) o[k] = c; }
    return Object.keys(o).length ? o : undefined;
  }
  return v === '' || v == null ? undefined : v;
}
const website = () => ({
  '@type': 'WebSite', '@id': WEBSITE_ID, name: NAME, url: SITE_URL, inLanguage: 'fr',
  publisher: { '@id': BUSINESS_ID },
});
const business = () => ({
  '@type': 'ProfessionalService',
  '@id': BUSINESS_ID,
  name: `${NAME} · ${JOB}`,
  alternateName: NAME,
  description: `${JOB} en ${AREA} : sites vitrines, landing pages, réservation en ligne, boutiques Shopify, fiches Google et automatisations pour les commerces, artisans et indépendants.`,
  url: SITE_URL,
  image: `${OG_IMAGE}`,
  logo: `${SITE_URL}assets/img/logo-1024.png`,
  telephone: TEL_INTL,
  email: contact.email,
  address: { '@type': 'PostalAddress', streetAddress: biz.street, postalCode: biz.postalCode, addressLocality: biz.city, addressRegion: AREA, addressCountry: 'FR' },
  areaServed: { '@type': 'AdministrativeArea', name: AREA },
  audience: { '@type': 'BusinessAudience', name: `Professionnels : ${PRO_WHO}` },
  priceRange: biz.priceRange,
  openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: biz.hours.days, opens: biz.hours.opens, closes: biz.hours.closes },
  founder: { '@id': PERSON_ID },
  sameAs: SAME_AS,
});
const person = () => ({
  '@type': 'Person', '@id': PERSON_ID, name: NAME, jobTitle: JOB, url: `${SITE_URL}a-propos`,
  image: PHOTO ? SITE_URL + PHOTO.slice(1) : undefined,
  sameAs: [IG_URL, LINKEDIN, GITHUB, TIKTOK].filter(Boolean),
  knowsLanguage: bio.languages.map(l => l.label),
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'ETNA' },
});
function graph(page, node, extra = []) {
  const url = SITE_URL + page.path;
  const crumbs = page.crumbs || [];
  return clean({
    '@context': 'https://schema.org',
    '@graph': [
      website(), business(), person(),
      { '@id': `${url}#page`, url, name: page.title, inLanguage: 'fr', isPartOf: { '@id': WEBSITE_ID },
        about: { '@id': BUSINESS_ID },
        ...(crumbs.length ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}), '@type': 'WebPage', ...node },
      ...(crumbs.length ? [{
        '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`,
        itemListElement: [{ name: 'Accueil', path: '' }, ...crumbs].map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: SITE_URL + c.path })),
      }] : []),
      ...extra,
    ],
  });
}
const ld = (data) => `\n  <script type="application/ld+json">\n${JSON.stringify(data, null, 2).replace(/</g, '\\u003c')}\n  </script>`;

// ── Gabarit ────────────────────────────────────────────
// page : { key, path, file, title, description, crumbs?, robots? }
// Écran d'arrivée (js/theme.js, js/fx.js) : pas sur les pages où l'on vient
// faire quelque chose (contact, devis, avis, pages légales, 404).
const INTRO_PAGES = ['home', 'realisations', 'tarifs', 'a-propos'];

function shell(page, { main, jsonld = null, css = [], scripts = [], keepMode = false, bodyClass = '', tail = '' }) {
  const url = SITE_URL + page.path;
  const robots = page.robots || 'index, follow';
  return `<!DOCTYPE html>
<!-- GÉNÉRÉ par scripts/build-site.mjs, ne pas éditer : npm run content -->
<html lang="fr"${INTRO_PAGES.includes(page.key) ? ' data-intro' : ''}>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
  <title>${esc(page.title)}</title>
  <meta name="description" content="${esc(page.description)}">
  <meta name="robots" content="${robots}">${page.key === '404' ? '' : `
  <link rel="canonical" href="${url}">`}${page.key === 'home' ? `
  <meta name="msvalidate.01" content="E357421C0966555E58E525532581185D">` : ''}
  <meta property="og:type" content="website">
  <meta property="og:locale" content="fr_FR">
  <meta property="og:site_name" content="${esc(NAME)} · ${JOB}">
  <meta property="og:title" content="${esc(page.ogTitle || page.title)}">
  <meta property="og:description" content="${esc(page.description)}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${OG_IMAGE}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(NAME)}, ${JOB} en ${AREA} : des sites et des outils qui vous amènent des clients">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(page.ogTitle || page.title)}">
  <meta name="twitter:description" content="${esc(page.description)}">
  <meta name="twitter:image" content="${OG_IMAGE}">
  <meta name="theme-color" content="#f0eee9">${page.head || ''}
  <script src="/js/theme.js"></script>
  <link rel="icon" href="/assets/img/favicon.png" sizes="96x96">
  <link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/assets/img/apple-touch-icon.png">
  <link rel="stylesheet" href="/css/site.css">
  <link rel="stylesheet" href="/css/vitrine.css">
  <link rel="stylesheet" href="/css/fx.css">${css.map(c => `\n  <link rel="stylesheet" href="${c}">`).join('')}${jsonld ? ld(jsonld) : ''}
</head>
<body class="${['p-' + page.key, bodyClass].filter(Boolean).join(' ')}"${keepMode ? ' data-keep-mode' : ''}>${SPRITE}

  <a class="skip" href="#main">Aller au contenu</a>
${topbar(page.key)}

  <main id="main" tabindex="-1">${main}
  </main>
${footer()}
${callbar(page.key)}

${tail}
  <script src="/js/deeplink.js"></script>${scripts.map(s => `\n  <script src="${s}"></script>`).join('')}
  <script src="/js/site.js" defer></script>
  <script src="/js/fx.js" defer></script>
  <script src="/js/reviews.js" defer></script>
  <script src="/js/consent.js" defer></script>
  <script src="/js/analytics.js" defer></script>
  <script src="/js/analytics-events.js" defer></script>
</body>
</html>
`;
}

// En-tête de page (pages intérieures)
const pageHead = (kicker, title, lead = '', extra = '') => `
    <header class="phead wrap">
      ${kicker ? `<p class="kicker">${kicker}</p>` : ''}
      <h1 class="phead__t">${bw(title)}</h1>
      ${lead ? `<p class="phead__lead">${lead}</p>` : ''}${extra}
    </header>`;

// ── Blocs partagés ─────────────────────────────────────
function offerCard(o, { level = 'h3' } = {}) {
  return `
          <li class="offer" id="offre-${o.id}">
            <span class="offer__ico">${icon(o.icon)}</span>
            <${level} class="offer__t">${servicePageOf(o.id) ? `<a href="/${servicePageOf(o.id).slug}">${esc(o.title)}</a>` : esc(o.title)}</${level}>
            <p class="offer__price price">${priceHtml(o.svc)}</p>
            <p class="offer__pitch">${esc(o.pitch)}</p>
            <ul class="offer__inc" aria-label="Compris">${o.includes.map(i => `<li>${icon('check')}${esc(i)}</li>`).join('')}</ul>
            <a class="text-link offer__go" href="/devis">Demander un devis${icon('arrow')}</a>
          </li>`;
}
// swipe : sur téléphone, les offres défilent au doigt (accueil).
const offerGrid = (level, { swipe = false } = {}) => swipe ? `
        <div class="swipe-wrap" data-swipe>
          <ul class="offers swipe" aria-label="Offres : faites défiler">${offers.map(o => offerCard(o, { level })).join('')}
          </ul>
          <div class="swipe__dots js-only" aria-hidden="true">${offers.map(() => '<i></i>').join('')}</div>
        </div>` : `
        <ul class="offers">${offers.map(o => offerCard(o, { level })).join('')}
        </ul>`;
const vatNote = `Prix nets : ${biz.vat}. Le prix final dépend de votre projet, il est fixé dans le devis avant de commencer.`;

// Diapositive d'un carrousel (page Réalisations), compacte : la capture, ce
// que c'est, le titre et les liens. Les textes (besoin, ce que j'ai fait, ce
// que ça permet) sont sur la page du projet.
const KIND_ICON = { mobile: 'mobile', plateforme: 'site', reservation: 'calendar', vitrine: 'page', interne: 'doc' };
function slideCard(p, { eager = false } = {}) {
  const c = caseOf(p);
  const link = linkOf(p);
  return `
            <li class="case case--mini rail__slide">
              <div class="case__top">
                <a class="case__media" href="${projectUrl(p)}" tabindex="-1" aria-hidden="true">
                  ${mockup(p, { eager, sizes: '(max-width: 760px) 78vw, 380px', count: p.device === 'mobile' ? 2 : 1 })}
                </a>
                <p class="case__badge">${icon(KIND_ICON[c.kind] || 'site')}${esc(c.label)}</p>
              </div>
              <div class="case__body">
                <h3 class="case__t"><a href="${projectUrl(p)}">${esc(p.title)}</a></h3>
                <p class="case__frame">${esc(c.frame)}</p>
                <p class="case__links"><a class="btn btn--sm" href="${projectUrl(p)}">Voir le projet${icon('arrow')}</a>${link ? ext(link.url, /App Store/.test(link.label) ? 'App Store' : 'Voir en ligne', 'btn btn--sm btn--ghost') : ''}</p>
              </div>
            </li>`;
}

const contactWays = () => [
  { key: 'phone', ic: 'phone', label: 'Téléphone', value: TEL_LOCAL, href: TEL_HREF, hint: 'Appelez-moi directement' },
  { key: 'rdv', ic: 'calendar', label: 'Rendez-vous', value: 'Choisir un créneau', href: RDV_HREF, hint: 'Je vous appelle à l’heure choisie' },
  { key: 'instagram', ic: 'instagram', label: 'Instagram', value: IG_HANDLE, href: IG_URL, ext: true, hint: 'Écrivez-moi en message privé' },
  { key: 'mail', ic: 'mail', label: 'E-mail', value: contact.email, href: MAIL_HREF, hint: 'Pour un message détaillé' },
  { key: 'linkedin', ic: 'linkedin', label: 'LinkedIn', value: 'arphan-drame', href: LINKEDIN, ext: true, hint: 'Mon profil professionnel' },
  TIKTOK && { key: 'tiktok', ic: 'tiktok', label: 'TikTok', value: '@' + TIKTOK.replace(/\/+$/, '').split('/').pop().replace(/^@/, ''), href: TIKTOK, ext: true, hint: 'Mes vidéos' },
].filter(Boolean);
const wayCard = (w) => `
          <li><a class="way way--${w.key}" href="${esc(w.href)}"${w.ext ? ' target="_blank" rel="noopener"' : ''}>
            <span class="way__ico">${icon(w.ic)}</span>
            <span class="way__txt"><span class="way__l">${esc(w.label)}</span><span class="way__v">${esc(w.value)}</span></span>
            ${icon('arrow', 'ico way__go')}
          </a></li>`;

// ══════════════════════════════════════════════════════
// ACCUEIL
// ══════════════════════════════════════════════════════
const PROBLEMS = [
  { ic: 'pin', t: 'Vous n’êtes pas sur Google Maps',
    d: 'Quand on cherche votre métier près de chez vous, ce sont vos concurrents qui apparaissent. Je crée ou je complète votre fiche Google.',
    sol: offer('fiche-google').title, svc: offer('fiche-google').svc, href: '/referencement-local' },
  { ic: 'chat', t: 'Vos rendez-vous se prennent par DM',
    d: 'Vous répondez aux messages un par un, à toute heure. Avec la réservation en ligne, vos clients choisissent seuls un créneau libre.',
    sol: offer('reservation').title, svc: offer('reservation').svc, href: '/site-reservation-en-ligne' },
  { ic: 'mobile', t: 'Votre site est lent ou vieillot sur téléphone',
    d: 'Vos clients vous découvrent souvent sur leur téléphone. Je refais votre site pour qu’il soit rapide, clair et donne confiance.',
    sol: 'Refonte de site', svc: refonte, href: '/refonte-site-internet' },
  { ic: 'doc', t: 'Vous faites vos devis à la main',
    d: 'Recopier les mêmes informations dans Word prend du temps. J’automatise vos devis, vos relances ou vos tableaux.',
    sol: offer('automatisation').title, svc: offer('automatisation').svc, href: '/tarifs#offre-automatisation' },
  { ic: 'instagram', t: 'Votre activité n’existe que sur Instagram',
    d: 'Sans site, Google ne vous trouve pas et vous dépendez d’un réseau social. Une page à vous rassemble votre offre et vos contacts.',
    sol: offer('landing-page').title, svc: offer('landing-page').svc, href: '/tarifs#offre-landing-page' },
];

const PROCESS = [
  { t: 'Premier échange gratuit', d: 'Vous m’expliquez votre activité et votre besoin, par téléphone, sur rendez-vous ou par message. Je vous réponds sous 48 h.' },
  { t: 'Devis et maquette', d: 'Je vous envoie un devis clair, puis une maquette pour voir le résultat avant de commencer.' },
  { t: 'Réalisation', d: 'Je construis votre site ou votre outil et je vous montre l’avancement. Vous validez à chaque étape.' },
  { t: 'Mise en ligne et suivi', d: 'Votre site est en ligne. Je vous montre comment l’utiliser et je reste joignable pour la suite.' },
];

// FAQ : prix lus dans la grille. Engagements validés avec Arphan le
// 30/10/2026 (délais : « environ une semaine » landing / vitrine).
const FAQ = [
  { q: 'Combien ça coûte ?',
    a: `Ça dépend de votre besoin. Une fiche Google commence à ${offer('fiche-google').svc.price}, une landing page à ${offer('landing-page').svc.price}, un site vitrine à ${offer('site-vitrine').svc.price}. Après un premier échange gratuit, je vous envoie un devis détaillé : le prix est fixé avant de commencer. Le nom de domaine et l’hébergement ont un petit coût annuel, indiqué dans le devis. Je suis en micro-entreprise : TVA non applicable, le prix affiché est celui que vous payez.` },
  { q: 'Combien de temps ça prend ?',
    a: 'Comptez environ une semaine pour une landing page ou un site vitrine, à partir du moment où j’ai vos textes et vos photos. Pour un projet plus grand (réservation, boutique, outil sur mesure), le délai est indiqué dans le devis.' },
  { q: 'Travaillez-vous avec les particuliers ?',
    a: `Non. Mes prestations sont réservées aux professionnels : ${PRO_WHO}.` },
  { q: 'Je n’y connais rien, c’est un problème ?',
    a: 'Pas du tout. Je m’occupe de la technique : nom de domaine, hébergement, mise en ligne. Je vous explique chaque étape simplement, sans jargon, et à la livraison je vous montre comment utiliser votre site.' },
  { q: 'Est-ce que le site m’appartient ?',
    a: 'Oui. Une fois la facture réglée, le site est à vous : le nom de domaine est enregistré à votre nom et je vous transmets les accès. Vous restez libre de changer de prestataire.' },
  { q: 'Comment se passe le paiement ?',
    a: 'Un acompte de 30 % à la signature du devis, le solde à la mise en ligne. Le paiement se fait par virement.' },
  { q: 'Et après la mise en ligne ?',
    a: `Je reste joignable. Si un défaut lié à mon travail apparaît dans le mois qui suit la mise en ligne, je le corrige sans frais. Ensuite, vous pouvez choisir un suivi mensuel (${priceText(maintenance)} : mises à jour, correctifs, petites évolutions) ou faire appel à moi seulement quand vous en avez besoin (${priceText(depannage)}).` },
];

function homePage() {
  const page = {
    key: 'home', path: '', file: 'index.html',
    // Mots-clés rankingCoach (23/11/2026) : « développeur web freelance »,
    // « création de site internet », « création de site internet paris ».
    title: `${JOB} · Création de site internet ${biz.city} · ${NAME}`,
    ogTitle: `${NAME} · ${JOB} · ${AREA}`,
    description: `${JOB} : création de site internet ${biz.city} et ${AREA}, site vitrine, réservation en ligne, fiche Google pour commerces et artisans. Devis gratuit.`,
    // Anciens liens (#projets/skywalk… de l'ancien mode classique et du mode
    // aventure) : renvoyés vers la bonne page avant tout affichage.
    head: `
  <script>
    (function (h) {
      var m = /^#(profil|parcours|projets|contact|portail|competences|formation|services)(?:\\/(.+))?$/.exec(h);
      if (!m) return;
      var to = { profil: '/a-propos', parcours: '/a-propos#parcours', competences: '/a-propos', formation: '/a-propos#parcours',
        contact: '/contact', portail: '/devis', services: '/tarifs', projets: m[2] ? '/realisations/' + m[2] : '/realisations' }[m[1]];
      location.replace(to);
    })(location.hash);
  </script>`,
  };
  const wk = projects.find(p => p.slug === 'wild-kedougou');
  const isl = projects.find(p => p.slug === 'islaah');
  const heroShot = shotsOf(wk)[0], heroCover = coverOf(wk), phoneShot = shotsOf(isl)[0];
  // Titre découpé mot à mot (entrée animée par css/fx.css) ; le texte lu
  // reste la phrase entière.
  let wi = 0;
  const words = (s) => s.split(' ').map(w => `<span class="w"><span style="--i:${wi++}">${w}</span></span>`).join(' ');
  // Bandeaux défilants : les prestations, rien d'autre.
  const tick = [...offers.map(o => o.title), 'Refonte de site', 'Maintenance'];
  const band = (cls) => `<div class="ticker__band ${cls}"><div class="ticker__track">${[0, 1].map(() => `<span class="ticker__set">${tick.map(t => `<span>${esc(t)}</span><i></i>`).join('')}</span>`).join('')}</div></div>`;

  const main = `
    <section class="hero" aria-labelledby="hero-t" data-hero>
      <div class="hero__bg" aria-hidden="true">
        <span class="aurora aurora--1"></span><span class="aurora aurora--2"></span><span class="aurora aurora--3"></span>
        <span class="hero__floor"></span>
        <span class="ghost"><span>Sites</span><span>Outils</span><span>Clients</span></span>
        <span class="hero__spot"></span>
      </div>
      <div class="wrap hero__grid">
        <div class="hero__txt">
          <h1 id="hero-t" class="hero__h1">
            <span class="hero__kicker"><span>${NAME} · ${JOB}<span class="hero__area"> · ${AREA}</span></span></span>
            <span class="hero__title">${words('Des sites et des outils qui vous amènent')} <em>${words('des clients')}<svg class="hero__swash" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d="M4 17C70 6 160 4 296 12" pathLength="1"/></svg></em></span>
          </h1>
          <p class="hero__lead">Pour les commerces, artisans et indépendants d’${AREA}.<span class="hero__more"> Je vous aide à être trouvé sur Google, à recevoir des réservations en ligne et à gagner du temps sur vos tâches.</span></p>
          <div class="hero__cta">
            <a class="btn btn--cta btn--lg" href="/devis" data-magnet>Demander un devis gratuit${icon('arrow')}</a>
            <a class="btn btn--lg btn--glass hero__alt" href="${RDV_HREF}">${icon('calendar')}Réserver un appel</a>
          </div>
          <p class="hero__trust">${icon('check')}Diagnostic gratuit en 48 h · ${AREA}</p>
        </div>
        <div class="hero__vis" aria-hidden="true">
          <img class="hero__seal" src="/assets/img/logo.svg" alt="" width="520" height="520" decoding="async">
          <div class="hero__stage" data-tilt>
            <figure class="mock mock--browser hero__browser">
              <div class="mock__bar"><i></i><i></i><i></i><span>votre-site.fr</span></div>
              <img src="${heroShot.src}" srcset="${heroCover.src} ${heroCover.size.w}w, ${heroShot.src} ${heroShot.size.w}w" sizes="(max-width: 900px) 88vw, 560px" alt="" width="${heroShot.size.w}" height="${heroShot.size.h}" decoding="async" fetchpriority="high">
            </figure>
            <figure class="mock mock--phone hero__phone"><img src="${phoneShot.src}" alt="" width="${phoneShot.size.w}" height="${phoneShot.size.h}" decoding="async"></figure>
            <span class="float float--1">${icon('pin')}Visible sur Google Maps</span>
            <span class="float float--2">${icon('calendar')}Nouvelle réservation</span>
            <span class="float float--3">${icon('bolt')}Devis envoyé automatiquement</span>
            <span class="float float--4">${icon('mobile')}Rapide sur téléphone</span>
          </div>
        </div>
      </div>
      <a class="hero__scroll" href="#pb" tabindex="-1" aria-hidden="true"><span></span></a>
    </section>

    <div class="ticker" aria-hidden="true">
      ${band('ticker__band--a')}
      ${band('ticker__band--b')}
    </div>

    <section class="sec" id="pb" aria-labelledby="pb-t">
      <div class="wrap">
        <header class="sec__head">
          <p class="kicker">Ce que je règle pour vous</p>
          <h2 class="sec__t" id="pb-t">Vous vous reconnaissez ?</h2>
        </header>
        <ul class="problems">${PROBLEMS.map(p => `
          <li class="problem">
            <span class="problem__ico">${icon(p.ic)}</span>
            <h3 class="problem__t">${esc(p.t)}</h3>
            <p class="problem__d">${esc(p.d)}</p>
            <p class="problem__sol"><span>${esc(p.sol)}</span><a class="price" href="${p.href}">${priceHtml(p.svc)}${icon('arrow', 'ico ico--xs')}</a></p>
          </li>`).join('')}
          <li class="problem problem--cta">
            <h3 class="problem__t">Autre chose ?</h3>
            <p class="problem__d">Dites-moi ce qui vous fait perdre du temps ou des clients. On en parle, c’est gratuit.</p>
            <p><a class="btn btn--cta btn--sm" href="/devis">Demander un devis gratuit${icon('arrow')}</a></p>
          </li>
        </ul>
      </div>
    </section>

    <section class="sec sec--alt" aria-labelledby="of-t">
      <div class="wrap">
        <header class="sec__head">
          <p class="kicker">Offres</p>
          <h2 class="sec__t" id="of-t">Création de site internet ${biz.city} : mes offres</h2>
          <p class="sec__lead">Création de site internet ${biz.city} et ${AREA} : des prix clairs, affichés « à partir de ». Ce qui est compris est écrit noir sur blanc.</p>
        </header>${offerGrid('h3', { swipe: true })}
        <p class="sec__more"><a class="btn" href="/tarifs">Voir la grille complète des tarifs${icon('arrow')}</a><span class="note">${esc(vatNote)}</span></p>
      </div>
    </section>

    <section class="sec" aria-labelledby="re-t">
      <div class="wrap">
        <header class="sec__head">
          <p class="kicker">Réalisations</p>
          <h2 class="sec__t" id="re-t">Ce que j’ai déjà construit</h2>
          <p class="sec__lead">Un outil de gestion pour un conseiller immobilier, un site de réservation, une commande à emporter en ligne : chaque projet expliqué simplement.</p>
        </header>
        <div class="rails rails--home">
          <section class="rail" aria-label="Projets à la une" data-rail>
            <div class="rail__nav js-only">
              <button type="button" class="icon-btn rail__btn" data-rail-prev aria-controls="rail-home" aria-label="Projet précédent">${icon('back')}</button>
              <button type="button" class="icon-btn rail__btn" data-rail-next aria-controls="rail-home" aria-label="Projet suivant">${icon('arrow')}</button>
            </div>
            <ul class="rail__track" id="rail-home" tabindex="0" aria-label="Projets à la une : faites défiler">${featured.map(p => slideCard(p)).join('')}
            </ul>
            <div class="rail__dots js-only" aria-hidden="true">${featured.map(() => '<i></i>').join('')}</div>
          </section>
        </div>
        <p class="sec__more"><a class="btn" href="/realisations">Voir toutes les réalisations${icon('arrow')}</a></p>
      </div>
    </section>

    <section class="sec sec--alt" aria-labelledby="pr-t">
      <div class="wrap">
        <header class="sec__head">
          <p class="kicker">Méthode</p>
          <h2 class="sec__t" id="pr-t">Comment ça se passe</h2>
        </header>
        <ol class="process" data-process>${PROCESS.map((s, i) => `
          <li class="process__s"><span class="process__n">${i + 1}</span><h3 class="process__t">${esc(s.t)}</h3><p>${esc(s.d)}</p></li>`).join('')}
        </ol>
      </div>
    </section>

    <section class="sec" aria-labelledby="me-t">
      <div class="wrap about">
        ${PHOTO ? `<img class="about__photo" src="${PHOTO}" alt="${esc(NAME)}" width="320" height="320" loading="lazy" decoding="async">` : ''}
        <div class="about__txt">
          <p class="kicker">Qui je suis</p>
          <h2 class="sec__t" id="me-t">Arphan, développeur web freelance à ${biz.city}</h2>
          <p>Je m’appelle ${esc(NAME)}, développeur web freelance à ${biz.city}, en ${AREA}. J’ai passé près de 3 ans en entreprise, chez DevPhantom, à créer en équipe des plateformes web et des applications mobiles. J’ai aussi publié seul une application sur l’App Store.</p>
          <p class="about__more">Aujourd’hui, je mets cette expérience au service des commerces, artisans et indépendants : des outils simples, expliqués sans jargon, qui vous amènent des clients et vous font gagner du temps.</p>
          <ul class="facts about__more">
            <li>${icon('pin')}${AREA}</li>
            <li>${icon('check')}Près de 3 ans en entreprise</li>
            <li>${icon('mobile')}Applications publiées sur l’App Store</li>
          </ul>
          <p><a class="text-link" href="/a-propos">En savoir plus sur mon parcours${icon('arrow')}</a></p>
        </div>
        <aside class="adv" aria-labelledby="adv-t">
          <span class="adv__ico">${icon('gamepad')}</span>
          <div>
            <h3 class="adv__t" id="adv-t">Découvrez mon univers en mode aventure</h3>
            <p>Un petit jeu dans le navigateur : vous explorez une ville et découvrez mon parcours et mes projets. Son conseillé, environ 5 minutes.</p>
          </div>
          <a class="btn btn--sm" href="/aventure" data-switch-adventure>Lancer le mode aventure${icon('arrow')}</a>
        </aside>
      </div>
    </section>

    <section class="sec sec--alt" aria-labelledby="faq-t">
      <div class="wrap faq-wrap">
        <header class="sec__head">
          <p class="kicker">Questions</p>
          <h2 class="sec__t" id="faq-t">Questions fréquentes</h2>
        </header>
        <div class="faq">${FAQ.map(f => `
          <details class="faq__i">
            <summary><h3>${esc(f.q)}</h3>${icon('chevron', 'ico faq__chev')}</summary>
            <p>${esc(f.a)}</p>
          </details>`).join('')}
        </div>
      </div>
    </section>

    <section class="sec cta" id="contact" aria-labelledby="ct-t">
      <div class="cta__bg" aria-hidden="true"><span class="aurora aurora--1"></span><span class="aurora aurora--2"></span></div>
      <div class="wrap cta__in">
        <p class="kicker">Contact</p>
        <h2 class="sec__t" id="ct-t">Parlons de votre projet</h2>
        <p class="sec__lead">Un premier échange gratuit et sans engagement. Choisissez le moyen le plus simple pour vous.</p>
        <p class="cta__main"><a class="btn btn--cta btn--lg btn--halo" href="/devis" data-magnet>Demander un devis gratuit${icon('arrow')}</a></p>
        <ul class="ways">${contactWays().slice(0, 4).map(wayCard).join('')}
        </ul>
      </div>
    </section>`;

  const jsonld = graph(page, { name: page.title, description: page.description }, [{
    '@type': 'FAQPage', '@id': `${SITE_URL}#faq`,
    mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }]);
  return [page, shell(page, { main, jsonld })];
}

// ══════════════════════════════════════════════════════
// RÉALISATIONS
// ══════════════════════════════════════════════════════
function realisationsPage() {
  const page = {
    key: 'realisations', path: 'realisations', file: 'realisations.html',
    title: `Réalisations · Sites, réservation et applications · ${NAME}`,
    description: `Projets réalisés par ${NAME}, ${JOB.toLowerCase()} en ${AREA} : site de réservation, applications publiées sur l’App Store, outils de gestion. Le besoin, ce que j’ai fait, ce que ça permet.`,
    crumbs: [{ name: 'Réalisations', path: 'realisations' }],
  };
  // Un carrousel par groupe : défilement natif au doigt (scroll-snap), flèches
  // et points ajoutés par js/site.js. Sans JS : une rangée qui défile.
  const jump = `
      <nav class="jump" aria-label="Types de projets">${GROUPS.map(g => `<a class="chip" href="#${g.id}">${esc(g.title)}<span class="rail__n">${g.items.length}</span></a>`).join('')}</nav>`;
  const main = `${pageHead('Réalisations', 'Ce que j’ai construit', 'Ouvrez un projet pour voir le besoin, ce que j’ai fait et ce que ça permet.', jump)}
    <div class="wrap rails">${GROUPS.map((g, gi) => `
      <section class="rail" id="${g.id}" aria-labelledby="rail-${g.id}-t" data-rail>
        <header class="rail__head">
          <h2 class="block__t" id="rail-${g.id}-t">${esc(g.title)}<span class="rail__n">${g.items.length}</span></h2>
          <div class="rail__nav js-only">
            <button type="button" class="icon-btn rail__btn" data-rail-prev aria-controls="rail-${g.id}" aria-label="Projet précédent">${icon('back')}</button>
            <button type="button" class="icon-btn rail__btn" data-rail-next aria-controls="rail-${g.id}" aria-label="Projet suivant">${icon('arrow')}</button>
          </div>
        </header>
        <ul class="rail__track" id="rail-${g.id}" tabindex="0" aria-label="${esc(g.title)} : faites défiler">${g.items.map((p, i) => slideCard(p, { eager: gi === 0 && i === 0 })).join('')}
        </ul>
        <div class="rail__dots js-only" aria-hidden="true">${g.items.map(() => '<i></i>').join('')}</div>
      </section>`).join('')}
    </div>
${ctaBand('Un projet du même genre ?', 'Expliquez-moi votre besoin : je vous dis gratuitement ce que je peux faire pour vous.')}`;
  const jsonld = graph(page, {
    '@type': 'CollectionPage', name: page.title, description: page.description,
    mainEntity: { '@type': 'ItemList', itemListElement: ordered.map((p, i) => ({
      '@type': 'ListItem', position: i + 1, url: SITE_URL + projectUrl(p).slice(1), name: p.title,
    })) },
  });
  return [page, shell(page, { main, jsonld })];
}

function ctaBand(title, text) {
  return `
    <section class="sec cta cta--band" aria-label="${esc(title)}">
      <div class="wrap cta__row">
        <div><h2 class="cta__t">${esc(title)}</h2><p>${esc(text)}</p></div>
        <p class="cta__btns"><a class="btn btn--cta" href="/devis">Demander un devis gratuit${icon('arrow')}</a><a class="btn" href="${RDV_HREF}">${icon('calendar')}Réserver un appel</a></p>
      </div>
    </section>`;
}

function projectPage(p, i) {
  const c = caseOf(p);
  const page = {
    key: 'realisations', path: `realisations/${p.slug}`, file: `realisations/${p.slug}.html`,
    title: `${p.title} · ${c.label} · ${NAME}`,
    description: `${c.need} ${c.result}`.slice(0, 158).replace(/\s+\S*$/, '') + '…',
    crumbs: [{ name: 'Réalisations', path: 'realisations' }, { name: p.title, path: `realisations/${p.slug}` }],
  };
  const link = linkOf(p);
  const shots = shotsOf(p);
  const mainTech = (p.mainTech || []).filter(t => (p.tech || []).includes(t));
  const prev =ordered[(i - 1 + ordered.length) % ordered.length];
  const next = ordered[(i + 1) % ordered.length];
  const gallery = p.device === 'mobile'
    ? mockup(p, { eager: true, count: Math.min(3, shots.length) })
    : mockup(p, { eager: true, sizes: '(max-width: 900px) 92vw, 1000px' });
  const moreShots = p.device === 'mobile' ? shots.slice(3) : shots.slice(1);
  const main = `
    <article class="proj">
      <header class="phead wrap">
        <nav class="crumbs" aria-label="Fil d’Ariane"><a href="/realisations">${icon('back')}Réalisations</a></nav>
        <p class="tags"><span class="tag tag--kind">${esc(c.label)}</span><span class="tag">${esc(c.frame)}</span>${p.status ? `<span class="tag tag--wip">${esc(p.status)}</span>` : ''}</p>
        <h1 class="phead__t">${bw(p.title)}</h1>${mainTech.length ? `
        <ul class="techs techs--main" aria-label="Technologies principales">${mainTech.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}
        ${link ? `<p class="proj__links">${ext(link.url, link.label, 'btn btn--cta')}</p>` : ''}
      </header>
      <div class="wrap proj__media">${gallery}
      </div>
      <div class="wrap proj__grid">
        <section class="proj__s"><h2>Le besoin</h2><p>${esc(c.need)}</p></section>
        <section class="proj__s"><h2>Ce que j’ai fait</h2><p>${esc(c.did)}</p></section>
        <section class="proj__s"><h2>Ce que ça permet</h2><p>${esc(c.result)}</p></section>
      </div>${moreShots.length ? `
      <div class="wrap proj__more">
        <h2 class="block__t">Autres écrans</h2>
        <ul class="shots${p.device === 'mobile' ? ' shots--phone' : ''}">${moreShots.map(s => `
          <li><figure class="mock ${p.device === 'mobile' ? 'mock--phone' : 'mock--browser'}">${p.device === 'mobile' ? '' : '<div class="mock__bar" aria-hidden="true"><i></i><i></i><i></i></div>'}<img src="${s.src}" alt="" width="${s.size.w}" height="${s.size.h}" loading="lazy" decoding="async"></figure><figcaption>${esc(s.alt)}</figcaption></li>`).join('')}
        </ul>
      </div>` : ''}
      <div class="wrap proj__tech">
        <h2>Toutes les technologies utilisées</h2>
        <ul class="techs">${(p.tech || []).map(t => `<li${mainTech.includes(t) ? ' class="is-main"' : ''}>${esc(t)}</li>`).join('')}</ul>
      </div>
      <nav class="wrap proj__nav" aria-label="Autres projets">
        <a href="${projectUrl(prev)}">${icon('back')}<span><small>Projet précédent</small>${esc(prev.title)}</span></a>
        <a href="${projectUrl(next)}"><span><small>Projet suivant</small>${esc(next.title)}</span>${icon('arrow')}</a>
      </nav>
    </article>
${ctaBand('Un projet du même genre ?', 'Expliquez-moi votre besoin : je vous dis gratuitement ce que je peux faire pour vous.')}`;
  const jsonld = graph(page, { name: page.title, description: page.description, mainEntity: { '@id': `${SITE_URL}${page.path}#work` } }, [{
    '@type': 'CreativeWork', '@id': `${SITE_URL}${page.path}#work`, name: p.title, genre: c.label,
    description: `${c.need} ${c.result}`, creator: { '@id': PERSON_ID },
    image: shots[0] ? SITE_URL + shots[0].src.slice(1) : undefined,
    sameAs: link ? link.url : undefined, keywords: (p.tech || []).join(', '),
  }]);
  return [page, shell(page, { main, jsonld })];
}

// ══════════════════════════════════════════════════════
// TARIFS
// ══════════════════════════════════════════════════════
// Illustrations des 3 bulles de /tarifs (décor). Trait = currentColor,
// aplats = classes .a-* (css/tarifs.css), animées au survol.
const BUB_ART = {
  'deja-un-site': `<svg class="bub__art" viewBox="0 0 120 96" aria-hidden="true" focusable="false">
                <rect class="a-card" x="8" y="10" width="86" height="64" rx="9"/>
                <path class="a-line" d="M8 25h86"/>
                <circle class="a-dot" cx="17" cy="17.5" r="2"/><circle class="a-dot" cx="24" cy="17.5" r="2"/><circle class="a-dot" cx="31" cy="17.5" r="2"/>
                <rect class="a-soft" x="18" y="34" width="38" height="7" rx="3.5"/>
                <rect class="a-faint" x="18" y="47" width="54" height="4" rx="2"/><rect class="a-faint" x="18" y="56" width="42" height="4" rx="2"/>
                <g class="a-spin"><circle class="a-accent" cx="92" cy="70" r="19"/>
                  <path class="a-ink" d="M83.5 67a9 9 0 0 1 15.4-3.6M100.5 73a9 9 0 0 1-15.4 3.6"/>
                  <path class="a-ink" d="m99.4 58.6-.4 5-5-.3M84.6 81.4l.4-5 5 .3"/></g>
              </svg>`,
  'pas-de-site': `<svg class="bub__art" viewBox="0 0 120 96" aria-hidden="true" focusable="false">
                <rect class="a-card a-dash" x="10" y="14" width="82" height="62" rx="9"/>
                <path class="a-line a-dash" d="M10 29h82"/>
                <g class="a-build"><rect class="a-soft" x="20" y="39" width="30" height="7" rx="3.5"/>
                  <rect class="a-faint" x="20" y="52" width="44" height="4" rx="2"/><rect class="a-faint" x="20" y="61" width="30" height="4" rx="2"/></g>
                <path class="a-cursor" d="m66 50 17 6.4-7.4 2.5-2.6 7.4z"/>
                <g class="a-twinkle"><path class="a-accent" d="M98 8c1 7.2 3.8 10 11 11-7.2 1-10 3.8-11 11-1-7.2-3.8-10-11-11 7.2-1 10-3.8 11-11z"/></g>
              </svg>`,
  'autre-besoin': `<svg class="bub__art" viewBox="0 0 120 96" aria-hidden="true" focusable="false">
                <g class="a-float"><path class="a-card" d="M50 10 76 24.5v29L50 68 24 53.5v-29z"/>
                  <path class="a-soft" d="M50 10 76 24.5 50 39 24 24.5z"/>
                  <path class="a-line" d="M24 24.5 50 39l26-14.5M50 39v29"/></g>
                <g class="a-chip"><rect class="a-accent" x="72" y="54" width="38" height="28" rx="9"/>
                  <path class="a-ink" d="m85 62-5 6 5 6M97 62l5 6-5 6"/></g>
                <path class="a-spark" d="M14 64c.7 4.4 2.6 6.3 7 7-4.4.7-6.3 2.6-7 7-.7-4.4-2.6-6.3-7-7 4.4-.7 6.3-2.6 7-7z"/>
              </svg>`,
};

function tarifsPage() {
  const page = {
    key: 'tarifs', path: 'tarifs', file: 'tarifs.html',
    title: `Tarifs création de site internet · Packs dès ${packs[0].amount} · ${NAME}`,
    description: `Tarifs de création de site internet à ${biz.city} : ${packs.length} packs dès ${packs[0].amount} (fiche Google, site vitrine, réservation en ligne) ou prestations à la carte. Prix affichés, devis gratuit.`,
    crumbs: [{ name: 'Tarifs', path: 'tarifs' }],
  };
  const catLabel = (id) => (T.CATEGORIES.find(c => c.id === id) || {}).label || '';
  const offerBy = new Map([...offers, ...careOffers].map(o => [o.service, o]));

  // Les 3 parcours (bulles) : chaque prestation doit être dans l'un d'eux.
  const paths = T.PATHS.map(p => {
    if (!BUB_ART[p.id]) throw new Error(`tarifs : pas d’illustration pour le parcours ${p.id}`);
    const top = p.top.map(t => {
      const name = typeof t === 'string' ? t : t.name;
      const o = offerBy.get(name) || null;
      return { s: serviceByName(name), o, ico: (o && o.icon) || t.icon || 'plus' };
    });
    const groups = p.groups.map(g => ({ ...g, list: g.services.map(serviceByName) }));
    const all = new Set([...top.map(x => x.s), ...groups.flatMap(g => g.list)]);
    // « dès … € » : le plus petit prix forfaitaire du parcours (hors prix à l'heure, au jour, au mois).
    const min = Math.min(...[...all].filter(s => !s.unit).map(euros));
    return { ...p, top, groups, all, min };
  });
  // Les prestations hors parcours ne s'affichent pas : elles restent dans
  // la page (bloc caché) pour que la recherche les trouve.
  const covered = new Set(paths.flatMap(p => [...p.all]));
  const searchOnly = T.SERVICES.filter(s => !covered.has(s));
  const CAT_ICON = { site: 'site', vendre: 'bag', modules: 'grid', visibilite: 'chart', design: 'palette',
    suivi: 'shield', creatif: 'cube', conseil: 'compass', app: 'code', infra: 'server' };

  // Ancre d'une prestation (#landing-page…) : à sa première apparition.
  const ids = new Set();
  const anchor = (s) => {
    const id = svcId(s);
    if (ids.has(id)) return '';
    ids.add(id);
    return ` id="${id}"`;
  };
  // Une prestation = une tuile : icône, nom, prix. Le détail (description,
  // ce qui est compris, devis) s'ouvre dans un panneau (js/tarifs.js) ;
  // sans JavaScript, la tuile se déplie sur place.
  // Données lues par le panier (js/panier.js) : catégorie principale, prix.
  const catIds = T.CATEGORIES.map(c => c.id);
  const cartData = (s) => ` data-cat="${esc(catLabel(s.cats[0]))}" data-cat-id="${s.cats[0]}" data-cat-i="${catIds.indexOf(s.cats[0])}" data-ico="${CAT_ICON[s.cats[0]] || 'plus'}" data-price="${esc(priceText(s))}" data-eur="${euros(s)}"${s.unit ? ` data-unit="${esc(s.unit)}"` : ''}`;
  const tile = (s, { ico, where, o = null, top = false }) => `
              <li class="tile${top ? ' tile--top' : ''}"${top && o ? ` id="offre-${o.id}"` : ''} data-name="${esc(s.name)}"${cartData(s)} data-search="${esc([o && o.title, s.name, s.desc, o && o.pitch, s.kw, where, ...s.cats.map(catLabel)].filter(Boolean).join(' '))}">
                <details class="tile__d"${anchor(s)}>
                  <summary class="tile__s">
                    <span class="tile__ico">${icon(ico)}</span>
                    <span class="tile__n">${esc(o && top ? o.title : s.name)}</span>${top ? `
                    <span class="tile__pitch">${esc(o ? o.pitch : s.desc)}</span>` : ''}
                    <span class="tile__p price">${priceHtml(s)}</span>
                    <span class="tile__more">${icon('plus')}<span class="sr-only">Voir le détail</span></span>
                  </summary>
                  <div class="tile__b" data-where="${esc(where)}" data-icon="${ico}">${o && top && o.title !== s.name ? `
                    <p class="tile__svc">${esc(s.name)}</p>` : ''}
                    <p class="tile__desc">${esc(s.desc)}</p>${o && top && o.includes ? `
                    <ul class="tile__inc" aria-label="Compris">${o.includes.map(i => `<li>${icon('check')}${esc(i)}</li>`).join('')}</ul>` : ''}
                    <a class="text-link tile__go" href="/devis">Demander un devis${icon('arrow')}</a>
                  </div>
                </details>
                <button type="button" class="tile__add js-only" data-add data-name="${esc(s.name)}" aria-pressed="false" aria-label="Ajouter « ${esc(s.name)} » au panier">${icon('plus')}${icon('check')}</button>
              </li>`;

  const route = (p, i) => `
        <section class="route route--${i + 1}" id="${p.id}" data-route aria-labelledby="${p.id}-t">
          <header class="route__head">
            <span class="route__n" aria-hidden="true">0${i + 1}</span>
            <span class="route__bub" aria-hidden="true">${BUB_ART[p.id]}</span>
            <div class="route__txt">
              <h2 class="route__t" id="${p.id}-t">${esc(p.title)}</h2>
              <p class="route__tag">${esc(p.tagline)}</p>
            </div>
            <a class="route__back" href="#situation">${icon('up')}<span>Changer de situation</span></a>
          </header>
          <section class="grp grp--top" aria-labelledby="${p.id}-top-t">
            <h3 class="grp__t" id="${p.id}-top-t"><span class="grp__ico">${icon('bolt')}</span>Les plus demandées</h3>
            <ul class="tiles tiles--top">${p.top.map(x => tile(x.s, { ico: x.ico, where: `${p.short} · Les plus demandées`, o: x.o, top: true })).join('')}
            </ul>
          </section>${p.groups.map(g => `
          <section class="grp" id="${p.id}-${g.id}" aria-labelledby="${p.id}-${g.id}-t">
            <h3 class="grp__t" id="${p.id}-${g.id}-t"><span class="grp__ico">${icon(g.icon)}</span>${esc(g.label)}<span class="grp__n">${g.list.length}</span></h3>
            <ul class="tiles">${g.list.map(s => tile(s, { ico: g.icon, where: `${p.short} · ${g.label}` })).join('')}
            </ul>
          </section>`).join('')}${p.more ? `
          <p class="route__more">${icon('search')}<span>${esc(p.more)}</span></p>` : ''}
        </section>`;

  const packCards = `
      <section class="packs" id="packs" aria-labelledby="packs-t">
        <h2 class="packs__t" id="packs-t">Trois packs, du plus simple au plus complet</h2>
        <ul class="packs__list">${packs.map((p, i) => `
          <li class="pack pack--${p.n}${p.badge ? ' pack--star' : ''}" id="pack-${p.id}" style="--i:${i}" data-name="${esc(p.title)}" data-pack data-cat="Packs" data-cat-id="pack" data-cat-i="-1" data-ico="${p.icon}" data-price="à partir de ${esc(p.amount)}" data-eur="${p.eur}" data-includes="${esc(p.list.map(s => s.name).join('|'))}">
            <article class="pack__in">${p.badge ? `
              <p class="pack__badge">${icon('spark')}${esc(p.badge)}</p>` : ''}
              <p class="pack__lvl" aria-label="Niveau ${p.n} sur ${packs.length}">${packs.map((_, j) => `<span${j <= i ? ' class="on"' : ''}></span>`).join('')}</p>
              <span class="pack__ico">${icon(p.icon)}</span>
              <h3 class="pack__name">${esc(p.title)}</h3>
              <p class="pack__pitch">${esc(p.pitch)}</p>
              <p class="pack__price price"><span class="price__from">à partir de</span> <span class="price__amount">${esc(p.amount)}</span></p>
              <ul class="pack__inc" aria-label="Compris dans le ${esc(p.title)}">${p.list.map(s => `
                <li${i && packs[i - 1].list.includes(s) ? '' : (i ? ' class="is-new"' : '')}>${icon('check')}<span>${svcPageOf(s) ? `<a href="/${svcPageOf(s).slug}">${esc(s.name)}</a>` : esc(s.name)}</span><small>${esc(s.price)}</small></li>`).join('')}
              </ul>
              <button type="button" class="btn${p.badge ? ' btn--cta' : ''} pack__add js-only" data-add data-name="${esc(p.title)}" aria-pressed="false"><span class="pack__off">${icon('plus')}Choisir ce pack</span><span class="pack__on">${icon('check')}Pack choisi</span></button>
              <a class="text-link pack__devis" href="/devis">Demander un devis${icon('arrow')}</a>
            </article>
          </li>`).join('')}
        </ul>
      </section>`;

  // Haut de page : la recherche, les 3 packs, puis les 3 bulles.
  const finder = `
      <div class="finder js-only" id="recherche" role="search">
        <div class="search">
          ${icon('search', 'ico search__ico')}
          <label class="sr-only" for="tarifSearch">Rechercher parmi les ${T.SERVICES.length} prestations</label>
          <input id="tarifSearch" class="search__input" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" aria-controls="tarifResults" placeholder="Rechercher une prestation">
          <button type="button" class="search__clear" id="tarifSearchClear" hidden>Effacer</button>
        </div>
        <p class="search__status" id="tarifStatus" role="status" aria-live="polite"></p>
        <div class="results" id="tarifResults" hidden>
          <ul class="tiles tiles--res" id="tarifList"></ul>
          <div class="noresult" id="tarifNone" hidden>
            <p>Votre besoin est peut-être spécifique : parlons-en.</p>
            <p class="cta__btns"><a class="btn btn--cta" href="/devis">Demander un devis gratuit${icon('arrow')}</a><a class="btn" href="/contact">Me contacter</a></p>
          </div>
        </div>
      </div>`;
  const bubbles = `
      <nav class="bubs" id="situation" aria-labelledby="situation-t">
        <h2 class="bubs__h">Ou composez votre panier, prestation par prestation</h2>
        <p class="bubs__k" id="situation-t">Votre situation</p>
        <ul class="bubs__list">${paths.map((p, i) => `
          <li class="bub bub--${i + 1}" style="--i:${i}">
            <a class="bub__a" href="#${p.id}" aria-haspopup="dialog">
              <span class="bub__ring" aria-hidden="true"></span>
              <span class="bub__disc">
                <span class="bub__glow" aria-hidden="true"></span>
                ${BUB_ART[p.id]}
                <strong class="bub__t">${esc(p.title)}</strong>
                <span class="bub__meta"><span class="bub__from">dès ${p.min} €</span><span class="bub__n">${p.all.size} prestations</span></span>
              </span>
              <span class="bub__tags" aria-hidden="true">${p.tags.map(esc).join(' · ')}</span>
            </a>
          </li>`).join('')}
        </ul>
      </nav>`;
  // Page : titre, recherche, 3 packs, 3 bulles ; le panier dans une
  // colonne blanche fixe à droite (ordinateur) ou en barre en bas
  // (téléphone). Les parcours restent écrits dans la page (Google, sans
  // JavaScript) ; js/tarifs.js les déplace dans la fenêtre #shopDlg,
  // ouverte par une bulle, avec le panier à côté.
  const main = `
    <div class="shop">
      <div class="shop__main">${pageHead('Tarifs', 'Tarifs : des prix clairs, affichés d’avance', 'Choisissez un pack ou composez votre panier. Je vous réponds sous 48 h avec un devis gratuit.')}
        <div class="shop__body wrap">${finder}${packCards}${bubbles}
          <p class="note shop__note">${esc(vatNote)}</p>
        </div>
      </div>
      <aside class="minicart minicart--page js-only" data-minicart aria-label="Votre panier"></aside>
    </div>
    <div class="cartbar cartbar--page js-only" data-cartbar></div>

    <div class="routes">
      <div class="wrap">${paths.map(route).join('')}${searchOnly.length ? `
        <div class="search-only" hidden>
          <ul class="tiles">${searchOnly.map(s => tile(s, { ico: CAT_ICON[s.cats[0]] || 'plus', where: catLabel(s.cats[0]) })).join('')}
          </ul>
        </div>` : ''}
        <p class="note routes__note">${esc(vatNote)}</p>
      </div>
    </div>

    <dialog class="shopdlg" id="shopDlg" aria-label="Prestations" autofocus>
      <div class="shopdlg__in">
        <header class="shopdlg__top">
          <nav class="shopdlg__tabs" aria-label="Votre situation">${paths.map((p, i) => `
            <button type="button" class="stab stab--${i + 1}" data-route="${p.id}" aria-pressed="false"><span class="stab__n" aria-hidden="true">0${i + 1}</span>${esc(p.short)}</button>`).join('')}
          </nav>
          <button type="button" class="shopdlg__x" data-close aria-label="Fermer">${icon('close')}</button>
        </header>
        <div class="shopdlg__grid">
          <div class="shopdlg__main" id="shopMain"></div>
          <aside class="minicart" data-minicart aria-label="Votre panier"></aside>
        </div>
        <div class="cartbar" data-cartbar></div>
      </div>
    </dialog>

    <dialog class="sheet" id="tarifSheet" aria-labelledby="sheetT">
      <div class="sheet__in">
        <button type="button" class="sheet__x" data-close aria-label="Fermer">${icon('close')}</button>
        <p class="sheet__k"><span class="sheet__ico"></span><span class="sheet__where"></span></p>
        <h2 class="sheet__t" id="sheetT"></h2>
        <p class="sheet__p price"></p>
        <div class="sheet__body"></div>
        <p class="sheet__btns"><button type="button" class="btn btn--cta sheet__add" data-add aria-pressed="false"><span class="sheet__add-off">${icon('plus')}Ajouter au panier</span><span class="sheet__add-on">${icon('check')}Dans le panier</span></button><a class="btn" href="${RDV_HREF}">${icon('calendar')}Réserver un appel</a></p>
        <p class="sheet__note">${esc(vatNote)}</p>
      </div>
    </dialog>
${cartHtml()}`;
  const jsonld = graph(page, { name: page.title, description: page.description }, [{
    '@type': 'OfferCatalog', '@id': `${SITE_URL}tarifs#catalogue`, name: 'Offres principales',
    itemListElement: [...packs.map(p => ({
      '@type': 'Offer', name: p.title, description: `${p.pitch} Comprend : ${p.list.map(s => s.name).join(', ')}.`, url: `${SITE_URL}tarifs#pack-${p.id}`,
      priceCurrency: 'EUR', price: String(p.eur),
      priceSpecification: { '@type': 'PriceSpecification', minPrice: p.eur, priceCurrency: 'EUR' },
      itemOffered: { '@type': 'Service', name: p.title, areaServed: AREA, provider: { '@id': BUSINESS_ID } },
    })), ...offers.map(o => ({
      '@type': 'Offer', name: o.title, description: o.pitch, url: `${SITE_URL}tarifs#offre-${o.id}`,
      priceCurrency: 'EUR', price: String(euros(o.svc)),
      priceSpecification: { '@type': 'PriceSpecification', minPrice: euros(o.svc), priceCurrency: 'EUR' },
      itemOffered: { '@type': 'Service', name: o.svc.name, areaServed: AREA, provider: { '@id': BUSINESS_ID } },
    }))],
  }]);
  return [page, shell(page, { main, jsonld, keepMode: true, css: ['/css/tarifs.css'], scripts: ['/js/contact-form.js', '/js/tarifs.js', '/js/panier.js'] })];
}

// Panier de /tarifs (js/panier.js) : panneau de validation (rappel du
// panier, prénom, nom, téléphone, e-mail), envoyé par EmailJS comme le
// devis. Rien de tout cela sans JavaScript.
function cartHtml() {
  return `
    <p class="sr-only" id="cartLive" role="status" aria-live="polite"></p>

    <dialog class="sheet cart" id="tarifCart" aria-labelledby="cartT">
      <div class="sheet__in">
        <button type="button" class="sheet__x" data-close aria-label="Fermer">${icon('close')}</button>

        <form class="cart__view cart__form" data-view="form" novalidate>
          <p class="sheet__k"><span class="sheet__ico">${icon('bag')}</span><span>Valider mon panier</span></p>
          <h2 class="sheet__t" id="cartT">Où puis-je vous répondre ?</h2>
          <div class="cart__recap" id="cartRecap"></div>
          <div class="cart__row">
            <label class="field"><span>Prénom <small>(facultatif)</small></span><input name="client_prenom" type="text" autocomplete="given-name"></label>
            <label class="field"><span>Nom <small>(facultatif)</small></span><input name="client_nom" type="text" autocomplete="family-name"></label>
          </div>
          <label class="field">Téléphone *<input name="client_tel" type="tel" autocomplete="tel" inputmode="tel" required></label>
          <label class="field">E-mail *<input name="client_email" type="email" autocomplete="email" inputmode="email" required></label>
          <label class="field"><span>Votre projet en quelques mots <small>(facultatif)</small></span><textarea name="client_message" rows="3" placeholder="Ex. : fleuriste à Montreuil, un site avant le printemps…"></textarea></label>
          <input type="hidden" name="from_name"><input type="hidden" name="from_email"><input type="hidden" name="message">
          <p class="cart__status" role="status"></p>
          <p class="sheet__btns"><button type="submit" class="btn btn--cta">Envoyer ma demande${icon('arrow')}</button><button type="button" class="btn" data-close>Continuer mes achats</button></p>
          <p class="sheet__note">${esc(vatNote)} Vos coordonnées servent uniquement à vous répondre. <a href="/confidentialite">Confidentialité</a></p>
        </form>

        <div class="cart__view cart__done" data-view="done" hidden>
          <span class="cart__check">${icon('check')}</span>
          <h2 class="sheet__t">Demande envoyée</h2>
          <p>Merci, j’ai bien reçu votre sélection. Je vous réponds sous 48 h, par e-mail ou par téléphone.</p>
          <p class="sheet__btns"><button type="button" class="btn btn--cta" data-close>Fermer</button></p>
        </div>
      </div>
    </dialog>`;
}

// ══════════════════════════════════════════════════════
// PAGES SERVICES (une par mot-clé suivi dans rankingCoach, 23/11/2026)
// ══════════════════════════════════════════════════════
// Une page par prestation que les clients cherchent sur Google. Prix lus
// dans SERVICES (jamais écrits ici), engagements repris de la FAQ (délais,
// propriété, paiement) : rien d'inventé, pas de promesse de résultat.
// kw : expression suivie dans rankingCoach, à garder telle quelle dans le
// texte (et dans le titre et le h1 des prestations).
// more : sections de conseil facultatives (t, p, list), sous le texte.
const LOCAL_LINE = `Je suis développeur web freelance à ${biz.city} ${biz.postalCode.slice(-2).replace(/^0/, '')}e et je travaille avec les commerces, artisans et indépendants de toute l’${AREA}. Vous avez un seul interlocuteur, du premier échange jusqu’après la mise en ligne.`;
const FAQ_OWN = FAQ.find(f => /appartient/.test(f.q));
const FAQ_PAY = FAQ.find(f => /paiement/.test(f.q));
const SERVICE_PAGES = [
  {
    slug: 'creation-site-vitrine', kw: 'création de site vitrine', offer: 'site-vitrine', icon: 'site',
    h1: `Création de site vitrine à ${biz.city}`,
    title: `Création de site vitrine à ${biz.city} dès ${serviceByName('Site vitrine').price} · ${NAME}`,
    services: ['Site vitrine', 'Landing page'],
    lead: 'Un site de plusieurs pages qui présente votre activité, donne confiance et permet de vous contacter en un geste, sur téléphone comme sur ordinateur.',
    desc: () => `Création de site vitrine à ${biz.city} pour commerces, artisans et indépendants, par un développeur web freelance du 18e. Dès ${serviceByName('Site vitrine').price}, devis gratuit.`,
    h2: 'Un site vitrine, pour quoi faire ?',
    text: [
      'Quand un client entend parler de vous, il vous cherche sur Google. Un site vitrine lui montre en quelques secondes ce que vous faites, où vous êtes, vos horaires et comment vous joindre. C’est aussi ce qui vous permet d’apparaître dans les résultats de recherche, au lieu de dépendre seulement d’Instagram ou du bouche-à-oreille.',
      'Je m’occupe de la création de site vitrine de A à Z : les pages, la mise en forme de vos textes et de vos photos, le nom de domaine, l’hébergement et la mise en ligne. Le site est codé sur mesure, pensé d’abord pour le téléphone et préparé pour Google dès le départ.',
      () => `Vous n’avez besoin que d’une page pour présenter une offre ? Je propose aussi la création de landing page, ${priceText(serviceByName('Landing page'))}.`,
    ],
    gets: ['Nom de domaine enregistré à votre nom', 'Le site vous appartient une fois réglé'],
    more: [
      { t: 'Quelles pages prévoir ?', p: 'Un site vitrine n’a pas besoin de beaucoup de pages. Celles-ci répondent aux questions que vos clients se posent avant de vous contacter :',
        list: [
          ['Accueil', 'ce que vous faites, pour qui et où, avec un bouton pour vous appeler ou vous écrire.'],
          ['Prestations', 'une présentation claire de chaque service, avec vos tarifs si vous souhaitez les afficher.'],
          ['Réalisations', 'vos photos de chantiers, de produits ou de prestations, pour montrer votre travail.'],
          ['Contact', 'téléphone, horaires, adresse ou zone de déplacement, et un formulaire.'],
        ] },
      { t: 'Ce qui fait varier le prix', p: () => `Le prix de départ est de ${serviceByName('Site vitrine').price}. Il augmente avec le nombre de pages et les options que vous choisissez :`,
        list: [
          ['Rédaction des textes', () => `si vous préférez ne pas les écrire vous-même, ${priceText(serviceByName('Rédaction des textes du site'))}.`],
          ['Logo et identité visuelle', () => `si vous n’en avez pas encore, ${priceText(serviceByName('Logo + identité visuelle'))}.`],
          ['Réservation en ligne', () => `pour que vos clients prennent rendez-vous seuls, ${priceText(serviceByName('Système de réservation / prise de RDV'))}.`],
          ['Fiche Google', () => `pour apparaître aussi sur Google Maps, ${priceText(serviceByName('Fiche Google Business Profile'))}.`],
        ] },
      { t: 'Ce que vous préparez', p: 'Pour démarrer, j’ai besoin de vos textes (même en vrac), de vos photos, de votre logo si vous en avez un, de vos horaires et de vos coordonnées. Vous ne savez pas quoi écrire ? On fait la liste ensemble lors du premier échange.' },
    ],
    faq: [
      { q: 'Combien coûte un site vitrine ?', a: () => `Un site vitrine commence à ${serviceByName('Site vitrine').price}. Après un premier échange gratuit, je vous envoie un devis détaillé : le prix est fixé avant de commencer. Le nom de domaine et l’hébergement ont un petit coût annuel, indiqué dans le devis.` },
      { q: 'Combien de temps faut-il pour créer un site vitrine ?', a: 'Comptez environ une semaine, à partir du moment où j’ai vos textes et vos photos.' },
      { q: 'Pourrai-je modifier mon site moi-même ?', a: () => `Oui, si vous le souhaitez. Je peux créer votre site avec WordPress (${priceText(serviceByName('Site WordPress'))}), avec une formation à la prise en main. Sinon, je m’occupe des modifications pour vous, à la demande ou avec un suivi mensuel (dès ${maintenance.price} par mois).` },
      FAQ_OWN,
    ],
    projects: ['wild-kedougou', 'orlena'],
  },
  {
    slug: 'site-reservation-en-ligne', kw: 'site de réservation en ligne', offer: 'reservation', icon: 'calendar',
    h1: 'Site de réservation en ligne',
    title: `Site de réservation en ligne · Prise de rendez-vous · ${NAME}`,
    services: ['Système de réservation / prise de RDV'],
    lead: 'Vos clients voient vos créneaux libres et réservent seuls, à toute heure. Ils reçoivent la confirmation par e-mail, le rendez-vous arrive dans votre agenda.',
    desc: () => `Site de réservation en ligne pour salons, instituts, coachs et artisans à ${biz.city} : vos clients réservent seuls un créneau libre. Dès ${serviceByName('Système de réservation / prise de RDV').price}, devis gratuit.`,
    h2: 'Fini les rendez-vous pris par message',
    text: [
      'Répondre aux messages et aux appels pour caler chaque rendez-vous prend du temps, et un message oublié, c’est un client perdu. Avec un site de réservation en ligne, le client choisit lui-même un créneau libre depuis son téléphone, à n’importe quelle heure.',
      'Je mets en place la réservation avec vos prestations, vos horaires et vos disponibilités. La confirmation part automatiquement par e-mail et le rendez-vous s’ajoute à votre agenda. Ça convient à tous ceux qui travaillent sur rendez-vous ou sur créneaux.',
      'J’ai déjà construit ce type de site : Wild Kédougou, un site de réservation avec calendrier des disponibilités et e-mails de confirmation (projet personnel).',
    ],
    gets: [],
    faq: [
      { q: 'Combien coûte un site de réservation en ligne ?', a: () => `La réservation en ligne commence à ${serviceByName('Système de réservation / prise de RDV').price}. Le prix exact dépend de vos prestations et de vos règles (durées, acompte, rappels) : il est fixé dans le devis, avant de commencer.` },
      { q: 'Je n’ai pas encore de site, c’est possible ?', a: () => `Oui. Je crée un site vitrine (${priceText(serviceByName('Site vitrine'))}) ou une landing page (${priceText(serviceByName('Landing page'))}) avec la réservation intégrée. Le devis détaille chaque partie.` },
      FAQ_OWN,
    ],
    projects: ['wild-kedougou', 'ugo', 'immoconnect'],
  },
  {
    slug: 'creation-boutique-en-ligne', kw: 'création de boutique en ligne', offer: 'boutique', icon: 'bag',
    h1: 'Création de boutique en ligne',
    title: `Création de boutique en ligne Shopify à ${biz.city} · ${NAME}`,
    services: ['Boutique Shopify', 'E-commerce (WooCommerce ou sur mesure)'],
    lead: 'Vendez vos produits sur internet avec une boutique à votre image : catalogue, paiement en ligne et commandes prêts à fonctionner.',
    desc: () => `Création de boutique en ligne Shopify ou sur mesure à ${biz.city} et en ${AREA} : produits, paiement et commandes prêts. Dès ${serviceByName('Boutique Shopify').price}, devis gratuit.`,
    h2: 'Votre boutique, prête à vendre',
    text: [
      'Une boutique en ligne permet à vos clients d’acheter quand ils le veulent, même quand votre magasin est fermé, et de vous trouver au-delà de votre quartier.',
      'Pour la plupart des commerces, je conseille Shopify : le paiement est sécurisé et vous gérez vous-même vos produits et vos commandes. Je personnalise la boutique à votre image, j’ajoute vos produits, je configure le paiement et les commandes, puis je vous montre comment l’utiliser.',
      'Si votre besoin sort du cadre de Shopify, je crée aussi des boutiques WooCommerce ou sur mesure.',
    ],
    gets: ['Prise en main expliquée à la livraison'],
    faq: [
      { q: 'Combien coûte une boutique en ligne ?', a: () => `Une boutique Shopify commence à ${serviceByName('Boutique Shopify').price}, une boutique WooCommerce ou sur mesure à ${serviceByName('E-commerce (WooCommerce ou sur mesure)').price}. Le prix est fixé dans le devis, avant de commencer. L’abonnement Shopify se règle directement auprès de Shopify.` },
      { q: 'Pourrai-je ajouter mes produits moi-même ?', a: () => `Oui. Avec Shopify, vous ajoutez vos produits, changez vos prix et suivez vos commandes depuis votre téléphone ou votre ordinateur. Je vous montre comment faire à la livraison, et une séance de formation est possible (${priceText(serviceByName('Formation à la gestion de votre site'))}).` },
      FAQ_PAY,
    ],
    projects: ['ugo'],
  },
  {
    slug: 'refonte-site-internet', kw: 'refonte de site internet', care: 'refonte', icon: 'site',
    h1: `Refonte de site internet à ${biz.city}`,
    title: `Refonte de site internet à ${biz.city} dès ${serviceByName('Refonte de site').price} · ${NAME}`,
    services: ['Refonte de site', 'Adaptation mobile / responsive'],
    lead: 'Votre site est lent, daté ou difficile à lire sur téléphone ? Je le refais pour qu’il soit rapide, clair et qu’il donne envie de vous contacter.',
    desc: () => `Refonte de site internet à ${biz.city} et en ${AREA} : un site plus rapide, moderne et lisible sur téléphone, contenus conservés. Dès ${serviceByName('Refonte de site').price}, devis gratuit.`,
    h2: 'Quand refaire son site ?',
    text: [
      'Un site qui met du temps à s’afficher, des textes trop petits sur téléphone, des informations plus à jour, un design d’une autre époque : vos visiteurs partent avant de vous appeler. Google tient compte, lui aussi, de la vitesse et de l’affichage sur téléphone.',
      'Pour la refonte de site internet, je pars de votre site actuel, qu’il soit sur WordPress, Wix ou fait à la main. Je garde ce qui fonctionne (vos textes, vos photos, votre nom de domaine) et je refais le reste : un design moderne, une navigation simple, un affichage rapide sur téléphone et des pages bien préparées pour Google.',
      () => `Si seul l’affichage sur téléphone pose problème, une adaptation mobile peut suffire, ${priceText(serviceByName('Adaptation mobile / responsive'))}.`,
    ],
    gets: ['Vos contenus et votre nom de domaine conservés', 'Nouveau design, pensé d’abord pour le téléphone', 'Bases du référencement Google'],
    more: [
      { t: 'Refonte complète ou simple amélioration ?', p: 'Tout refaire n’est pas toujours nécessaire. Je regarde votre site et je vous conseille la solution la plus simple pour votre besoin :',
        list: [
          ['Le site est lisible sur ordinateur, mais pas sur téléphone', () => `une adaptation mobile, ${priceText(serviceByName('Adaptation mobile / responsive'))}.`],
          ['Le site est lent', () => `une optimisation de la vitesse, ${priceText(serviceByName('Optimisation performance / PageSpeed'))}.`],
          ['Vous voulez quitter Wix, Joomla ou un autre outil', () => `une migration vers WordPress ou un site sur mesure, contenus repris, ${priceText(serviceByName('Migration de CMS'))}.`],
          ['Le design et les contenus ont vieilli', () => `une refonte, ${priceText(serviceByName('Refonte de site'))}.`],
        ] },
      { t: 'Garder votre place sur Google', p: 'C’est le point à ne pas négliger dans une refonte. Si les adresses des pages changent sans précaution, Google et vos clients tombent sur des pages introuvables. Avant de commencer, je fais la liste de vos pages. Je garde ensuite leurs adresses ou je mets en place des redirections, puis je reprends les titres et les descriptions.' },
      { t: 'Ce que vous préparez', p: 'L’adresse de votre site, les accès à votre outil (WordPress, Wix ou autre), à l’hébergement et au nom de domaine. Si vous ne les retrouvez pas, dites-le-moi au premier échange : on regarde ensemble à qui les demander.' },
    ],
    faq: [
      { q: 'Combien coûte une refonte de site ?', a: () => `Une refonte commence à ${serviceByName('Refonte de site').price}. Le prix dépend du nombre de pages et de ce qu’il faut refaire : je regarde votre site, puis je vous envoie un devis détaillé, fixé avant de commencer.` },
      { q: 'Vais-je perdre ma place sur Google ?', a: 'Je garde les adresses de vos pages ou je mets en place des redirections, pour que Google et vos clients retrouvent tout. Les titres et les descriptions de vos pages sont repris et améliorés.' },
      FAQ_OWN,
    ],
    projects: [],
  },
  {
    slug: 'maintenance-site-web', kw: 'maintenance de site web', care: 'maintenance', icon: 'calendar',
    h1: 'Maintenance de site web',
    title: `Maintenance de site web · Suivi mensuel et dépannage · ${NAME}`,
    services: ['Maintenance', 'Intervention / dépannage'],
    lead: 'Mises à jour, correctifs, petites modifications : je m’occupe de votre site chaque mois, et j’interviens en cas de panne.',
    desc: () => `Maintenance de site web à ${biz.city} et en ${AREA} : mises à jour, correctifs et petites évolutions dès ${maintenance.price} par mois, dépannage dès ${depannage.price} de l’heure.`,
    h2: 'Un site, ça s’entretient',
    text: [
      'Un site laissé sans suivi finit par poser problème : extensions plus à jour, formulaire qui n’envoie plus rien, page qui s’affiche mal, informations dépassées. Souvent, on s’en rend compte quand un client le signale.',
      'Avec la maintenance de site web, je fais les mises à jour, je corrige ce qui ne va pas et je réalise les petites évolutions dont vous avez besoin : un nouveau tarif, une photo, une page à modifier. Vous avez un seul contact, joignable par téléphone ou e-mail.',
      () => `Vous préférez faire appel à moi seulement en cas de besoin ? Le dépannage est facturé ${priceText(depannage)}. Je reprends aussi des sites que je n’ai pas créés : WordPress, Shopify ou sites sur mesure.`,
    ],
    gets: ['Mises à jour', 'Correctifs', 'Petites évolutions chaque mois', 'Un seul contact, par téléphone ou e-mail'],
    faq: [
      { q: 'Combien coûte la maintenance d’un site ?', a: () => `Le suivi mensuel commence à ${maintenance.price} par mois. Sans suivi, le dépannage est facturé ${priceText(depannage)}. Le contenu exact du suivi est écrit dans le devis.` },
      { q: 'Mon site a été fait par quelqu’un d’autre, vous pouvez le reprendre ?', a: 'Oui. Je regarde d’abord comment il est construit, puis je vous dis ce que je peux prendre en charge et à quel prix.' },
      { q: 'Et si vous avez créé mon site ?', a: 'Si un défaut lié à mon travail apparaît dans le mois qui suit la mise en ligne, je le corrige sans frais. Ensuite, vous choisissez entre le suivi mensuel et le dépannage à la demande.' },
    ],
    projects: [],
  },
  {
    slug: 'referencement-local', kw: 'référencement local', offer: 'fiche-google', icon: 'pin',
    h1: 'Référencement local et fiche Google',
    title: `Référencement local à ${biz.city} · Fiche Google Maps · ${NAME}`,
    services: ['Fiche Google Business Profile', 'Audit SEO', 'SEO technique + données structurées'],
    lead: 'Apparaissez sur Google Maps et dans les recherches près de chez vous, quand un client cherche votre métier dans votre quartier.',
    desc: () => `Référencement local à ${biz.city} : création ou reprise de votre fiche Google pour apparaître sur Google Maps près de chez vous. Dès ${serviceByName('Fiche Google Business Profile').price}, devis gratuit.`,
    h2: 'Être trouvé par les clients du quartier',
    text: [
      'Quand quelqu’un cherche « coiffeur Paris 18 » ou « plombier près de moi », Google affiche d’abord une carte avec quelques établissements. Le référencement local, c’est le travail qui vous aide à apparaître dans cette carte et dans les résultats de votre zone.',
      'La création de fiche Google, ou la reprise de celle que vous avez : je remplis les catégories, horaires, services, zone d’intervention, photos et liens vers votre site, votre téléphone et vos réseaux. Une fiche complète et à jour donne à Google et à vos clients les informations dont ils ont besoin.',
      () => `Pour aller plus loin, un audit SEO (${priceText(serviceByName('Audit SEO'))}) fait le point sur votre site et votre présence sur Google, avec un plan d’action clair.`,
    ],
    gets: [],
    faq: [
      { q: 'Combien de temps pour apparaître sur Google Maps ?', a: 'Une fois la fiche validée par Google, elle peut apparaître rapidement. Sa position dépend ensuite de la distance avec la personne qui cherche, de votre activité, de vos avis et de la concurrence : personne ne peut garantir la première place.' },
      { q: 'Faut-il un site internet pour avoir une fiche Google ?', a: 'Non, une fiche peut exister sans site. Mais un site relié à votre fiche donne plus d’informations à vos clients et à Google.' },
      FAQ_PAY,
    ],
    projects: ['wild-kedougou'],
  },
];
// Pages métier (29/11/2026) : mêmes gabarit, prix et règles que les pages
// services. Une page = de vrais besoins du métier, pas une copie par quartier.
// Titre et h1 en « création de site pour… » : sur « site internet coiffeur
// paris », Google montre des salons, pas des créateurs de sites (13/12/2026).
const TRADE_PAGES = [
  {
    slug: 'site-internet-coiffeur', kw: 'site internet coiffeur', offer: 'reservation', icon: 'calendar', trade: 'Salons de coiffure et barbiers',
    h1: 'Création de site internet pour coiffeur et barbier',
    title: `Création de site internet pour coiffeur à ${biz.city} · ${NAME}`,
    services: ['Site vitrine', 'Système de réservation / prise de RDV', 'Fiche Google Business Profile'],
    lead: 'Vos prestations, vos tarifs et vos créneaux libres au même endroit : vos clients réservent seuls, même quand vous avez les mains prises.',
    desc: () => `Création de site internet pour coiffeur et barbier à ${biz.city} : prestations, tarifs, rendez-vous en ligne, fiche Google. Site dès ${serviceByName('Site vitrine').price}, devis gratuit.`,
    h2: 'Un site internet coiffeur, qu’est-ce que ça change ?',
    text: [
      'En pleine coupe, vous ne pouvez pas répondre au téléphone. Avec la prise de rendez-vous en ligne, le client choisit sa prestation et un créneau libre depuis son téléphone, le soir ou le dimanche, et reçoit sa confirmation par e-mail.',
      'Un site internet coiffeur ou un site internet barbier montre aussi ce qu’un profil Instagram ne montre pas d’un coup d’œil : vos tarifs, vos horaires, votre adresse et l’accès au salon. Je le crée de A à Z avec vos textes et vos photos, pensé d’abord pour le téléphone.',
      () => `Vous avez déjà un outil de rendez-vous et vous voulez le garder ? Je crée le site (${priceText(serviceByName('Site vitrine'))}) et j’y place le lien vers votre outil.`,
    ],
    gets: ['Vos prestations et vos tarifs, faciles à lire', 'Photos de vos réalisations', 'Itinéraire, horaires et appel en un geste'],
    faq: [
      { q: 'Combien coûte un site pour un salon de coiffure ?', a: () => `Un site vitrine commence à ${serviceByName('Site vitrine').price} et la réservation en ligne à ${serviceByName('Système de réservation / prise de RDV').price}. Le prix dépend de vos prestations et de vos règles (durées, acompte, rappels) : il est fixé dans le devis, avant de commencer.` },
      { q: 'J’ai seulement Instagram, est-ce suffisant ?', a: 'Instagram montre bien votre travail. Un site le complète : il peut apparaître sur Google quand quelqu’un cherche un salon près de chez lui, et il donne tout de suite les tarifs, les horaires et la prise de rendez-vous.' },
      FAQ_OWN,
    ],
    projects: ['wild-kedougou'],
  },
  {
    slug: 'site-internet-institut-de-beaute', kw: 'site internet institut de beauté', offer: 'reservation', icon: 'calendar', trade: 'Instituts et esthéticiennes',
    h1: 'Création de site internet pour institut de beauté',
    title: `Création de site pour institut de beauté à ${biz.city} · ${NAME}`,
    services: ['Site vitrine', 'Système de réservation / prise de RDV', 'Fiche Google Business Profile'],
    lead: 'Vos soins, leur durée, leur prix et vos disponibilités : vos clientes et clients savent tout avant de réserver.',
    desc: () => `Création de site internet pour institut de beauté et esthéticienne à ${biz.city} : soins, tarifs, réservation en ligne et fiche Google. Site dès ${serviceByName('Site vitrine').price}, devis gratuit.`,
    h2: 'Présenter vos soins, remplir votre agenda',
    text: [
      'Durée du soin, prix, préparation : ces questions reviennent à chaque message. Un site internet institut de beauté y répond une fois pour toutes, avec une fiche claire par soin.',
      'La réservation en ligne tient compte de la durée de chaque soin et de vos horaires. La confirmation part par e-mail et le rendez-vous s’ajoute à votre agenda : vous répondez à moins de messages et vous gardez la main sur votre planning.',
      'Un site internet esthéticienne convient aussi si vous travaillez à domicile ou en cabine partagée : je peux afficher votre zone de déplacement sans publier votre adresse.',
    ],
    gets: ['Une présentation claire de chaque soin', 'Durées et prix à jour', 'Appel, WhatsApp ou réservation en un geste'],
    faq: [
      { q: 'Combien coûte un site pour un institut de beauté ?', a: () => `Un site vitrine commence à ${serviceByName('Site vitrine').price} et la réservation en ligne à ${serviceByName('Système de réservation / prise de RDV').price}. Après un premier échange gratuit, je vous envoie un devis détaillé : le prix est fixé avant de commencer.` },
      { q: 'Peut-on demander un acompte à la réservation ?', a: 'C’est possible selon l’outil de paiement choisi. On en parle au premier échange et le devis précise ce qui est compris.' },
      FAQ_OWN,
    ],
    projects: ['wild-kedougou'],
  },
  {
    slug: 'site-internet-boulangerie', kw: 'site internet boulangerie', offer: 'site-vitrine', icon: 'bag', trade: 'Boulangeries et commerces de bouche',
    h1: 'Création de site internet pour boulangerie',
    title: `Création de site internet pour boulangerie à ${biz.city} · ${NAME}`,
    services: ['Site vitrine', 'E-commerce (WooCommerce ou sur mesure)', 'Fiche Google Business Profile'],
    lead: 'Vos produits, vos horaires et, si vous le souhaitez, la commande à retirer en boutique, depuis un téléphone.',
    desc: () => `Création de site internet pour boulangerie à ${biz.city} : produits, horaires, fiche Google et site click and collect. Site dès ${serviceByName('Site vitrine').price}, devis gratuit.`,
    h2: 'De la recherche Google à la commande retirée',
    text: [
      'Êtes-vous ouvert dimanche ? Peut-on commander un gâteau pour samedi ? Un site internet boulangerie répond à ces questions sans que vous ayez à décrocher, avec des horaires à jour, vos spécialités et un moyen simple de vous joindre.',
      'Pour aller plus loin, un site click and collect permet à vos clients de commander en ligne et de passer retirer à l’heure choisie. Vous préparez à l’avance et la file avance plus vite.',
      'J’ai conçu et développé Ugo, une plateforme de commande à emporter pensée pour les boulangers et les restaurateurs (projet personnel) : menu en ligne, choix de l’heure de retrait, suivi de commande et espace commerçant. Vous pouvez essayer la démo.',
    ],
    gets: ['Vos produits et vos spécialités en photos', 'Horaires et fermetures faciles à trouver', 'Itinéraire et appel en un geste'],
    faq: [
      { q: 'Combien coûte un site pour une boulangerie ?', a: () => `Un site vitrine commence à ${serviceByName('Site vitrine').price}. Avec la commande en ligne sur mesure, comptez à partir de ${serviceByName('E-commerce (WooCommerce ou sur mesure)').price}. Le prix est fixé dans le devis, avant de commencer.` },
      { q: 'Faut-il que le client paie en ligne ?', a: 'Pas forcément. La commande peut être payée en boutique au moment du retrait, ou en ligne : vous choisissez.' },
      FAQ_OWN,
    ],
    projects: ['ugo'],
  },
];
const servicePageOf = (offerId) => SERVICE_PAGES.find(s => s.offer === offerId || s.care === offerId);
// Packs qui comprennent l'une de ces prestations (pages services).
const packsOf = (svcs) => packs.filter(p => p.list.some(s => svcs.includes(s)));
// Page service d'une prestation (liens depuis les packs de /tarifs).
const svcPageOf = (svc) => SERVICE_PAGES.find(p => p.services.includes(svc.name));
const val = (v) => typeof v === 'function' ? v() : v;

function servicePage(s) {
  const svcs = s.services.map(serviceByName);
  const base = (s.offer && offer(s.offer)) || careOffers.find(o => o.id === s.care) || {};
  const gets = [...(base.includes || [svcs[0].desc]), ...s.gets];
  const page = {
    key: 'service', path: s.slug, file: `${s.slug}.html`,
    title: s.title,
    description: val(s.desc),
    crumbs: [{ name: s.h1, path: s.slug }],
  };
  const projs = s.projects.map(bySlug).filter(Boolean);
  const others = SERVICE_PAGES.filter(o => o !== s);
  const main = `${pageHead(s.trade ? 'Votre métier' : 'Services', s.h1, esc(s.lead), `
      <ul class="svc-prices" aria-label="Tarifs">${svcs.map(v => `
        <li><span>${esc(v.name)}</span><span class="price">${priceHtml(v)}</span></li>`).join('')}
      </ul>${packsOf(svcs).length ? `
      <p class="svc-packs">Aussi compris dans nos packs : ${packsOf(svcs).map(p => `<a href="/tarifs#pack-${p.id}">${esc(p.title)}</a> (dès ${esc(p.amount)})`).join(', ').replace(/, ([^,]*)$/, ' et $1')}.</p>` : ''}
      <p class="svc-cta"><a class="btn btn--cta btn--lg" href="/devis" data-magnet>Demander un devis gratuit${icon('arrow')}</a><a class="btn btn--lg" href="${RDV_HREF}">${icon('calendar')}Réserver un appel</a></p>`)}

    <section class="sec" aria-labelledby="svc-why">
      <div class="wrap prose svc-prose">
        <h2 class="sec__t" id="svc-why">${esc(s.h2)}</h2>${s.text.map(t => `
        <p>${esc(val(t))}</p>`).join('')}
        <p>${esc(LOCAL_LINE)}</p>${(s.more || []).map(m => `
        <h2 class="svc-prose__t">${esc(m.t)}</h2>
        <p>${esc(val(m.p))}</p>${m.list ? `
        <ul>${m.list.map(([k, d]) => `
          <li><strong>${esc(k)}</strong> : ${esc(val(d))}</li>`).join('')}
        </ul>` : ''}`).join('')}
      </div>
    </section>

    <section class="sec sec--alt" aria-labelledby="svc-inc">
      <div class="wrap">
        <header class="sec__head">
          <p class="kicker">Compris</p>
          <h2 class="sec__t" id="svc-inc">Ce que vous obtenez</h2>
        </header>
        <ul class="svc-gets">${gets.map(g => `<li>${icon('check')}${esc(g)}</li>`).join('')}</ul>
        <p class="sec__more"><span class="note">${esc(vatNote)}</span></p>
      </div>
    </section>

    <section class="sec" aria-labelledby="svc-how">
      <div class="wrap">
        <header class="sec__head">
          <p class="kicker">Méthode</p>
          <h2 class="sec__t" id="svc-how">Comment ça se passe</h2>
        </header>
        <ol class="process" data-process>${PROCESS.map((p, i) => `
          <li class="process__s"><span class="process__n">${i + 1}</span><h3 class="process__t">${esc(p.t)}</h3><p>${esc(p.d)}</p></li>`).join('')}
        </ol>
      </div>
    </section>${projs.length ? `

    <section class="sec sec--alt" aria-labelledby="svc-re">
      <div class="wrap">
        <header class="sec__head">
          <p class="kicker">Réalisations</p>
          <h2 class="sec__t" id="svc-re">Des projets du même genre</h2>
        </header>
        <div class="rails">
          <section class="rail" aria-label="Projets du même genre" data-rail>
            <ul class="rail__track" id="rail-${s.slug}" tabindex="0" aria-label="Projets : faites défiler">${projs.map(p => slideCard(p)).join('')}
            </ul>
          </section>
        </div>
      </div>
    </section>` : ''}

    <section class="sec${projs.length ? '' : ' sec--alt'}" aria-labelledby="svc-faq">
      <div class="wrap faq-wrap">
        <header class="sec__head">
          <p class="kicker">Questions</p>
          <h2 class="sec__t" id="svc-faq">Questions fréquentes</h2>
        </header>
        <div class="faq">${s.faq.map(f => `
          <details class="faq__i">
            <summary><h3>${esc(f.q)}</h3>${icon('chevron', 'ico faq__chev')}</summary>
            <p>${esc(val(f.a))}</p>
          </details>`).join('')}
        </div>
      </div>
    </section>

    <nav class="sec svc-more" aria-labelledby="svc-o">
      <div class="wrap">
        <h2 class="block__t" id="svc-o">${s.trade ? 'Mes services' : 'Mes autres services'}</h2>
        <ul class="svc-links">${others.map(o => `
          <li><a href="/${o.slug}">${icon(o.icon)}<span>${esc(o.h1)}</span>${icon('arrow', 'ico ico--xs')}</a></li>`).join('')}
          <li><a href="/tarifs">${icon('doc')}<span>Tous les tarifs</span>${icon('arrow', 'ico ico--xs')}</a></li>
        </ul>
        <h2 class="block__t svc-more__t" id="svc-m">Par métier</h2>
        <ul class="svc-links" aria-labelledby="svc-m">${TRADE_PAGES.filter(o => o !== s).map(o => `
          <li><a href="/${o.slug}">${icon(o.icon)}<span>${esc(o.trade)}</span>${icon('arrow', 'ico ico--xs')}</a></li>`).join('')}
        </ul>
      </div>
    </nav>
${ctaBand('Parlons de votre projet', 'Expliquez-moi votre besoin : je vous dis gratuitement ce que je peux faire pour vous.')}`;
  const faq = s.faq.map(f => ({ q: f.q, a: val(f.a) }));
  const jsonld = graph(page, { name: page.title, description: page.description, mainEntity: { '@id': `${SITE_URL}${s.slug}#service` } }, [{
    '@type': 'Service', '@id': `${SITE_URL}${s.slug}#service`, name: s.h1, serviceType: s.kw,
    description: s.lead, provider: { '@id': BUSINESS_ID },
    areaServed: [{ '@type': 'City', name: biz.city }, { '@type': 'AdministrativeArea', name: AREA }],
    audience: { '@type': 'BusinessAudience', name: `Professionnels : ${PRO_WHO}` },
    offers: svcs.map(v => ({
      '@type': 'Offer', name: v.name, priceCurrency: 'EUR',
      priceSpecification: { '@type': 'PriceSpecification', minPrice: euros(v), priceCurrency: 'EUR' },
    })),
  }, {
    '@type': 'FAQPage', '@id': `${SITE_URL}${s.slug}#faq`,
    mainEntity: faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  }]);
  return [page, shell(page, { main, jsonld })];
}

// ══════════════════════════════════════════════════════
// À PROPOS
// ══════════════════════════════════════════════════════
function aproposPage() {
  const page = {
    key: 'a-propos', path: 'a-propos', file: 'a-propos.html',
    title: `À propos · ${NAME}, ${JOB.toLowerCase()} en ${AREA}`,
    description: `${NAME}, ${JOB.toLowerCase()} en ${AREA} : près de 3 ans en entreprise, des applications publiées sur l’App Store, et des sites pensés pour les commerces et indépendants.`,
    crumbs: [{ name: 'À propos', path: 'a-propos' }],
  };
  // Parcours : étapes datées, de la plus récente à la plus ancienne, plus
  // l'installation en freelance (avis SIRENE).
  const dated = steps.filter(s => /\d{4}/.test(s.date)).slice().reverse();
  const timeline = [
    { date: `depuis ${biz.since.slice(3)}`, title: `${JOB}, micro-entreprise`, place: AREA },
    ...dated.map(s => ({ date: s.date, title: s.title, place: s.slug === 'devphantom' ? 'DevPhantom, en équipe' : (s.place || '') })),
  ];
  const groups = profile.skillGroups.filter(g => !/IA/.test(g.label));
  const main = `
    <header class="phead wrap phead--about">
      ${PHOTO ? `<img class="about__photo" src="${PHOTO}" alt="${esc(NAME)}" width="320" height="320" fetchpriority="high" decoding="async">` : ''}
      <div>
        <p class="kicker">À propos</p>
        <h1 class="phead__t">${bw(`${NAME}, ${JOB.toLowerCase()} en ${AREA}`)}</h1>
        <p class="phead__lead">Je crée des sites et des outils simples pour les commerces, artisans et indépendants. Mon objectif : que vous trouviez plus de clients et que vous perdiez moins de temps.</p>
      </div>
    </header>
    <div class="wrap about-page">
      <section class="prose" aria-labelledby="qui-t">
        <h2 id="qui-t">Qui je suis</h2>
        <p>J’ai passé près de 3 ans en entreprise, en alternance chez DevPhantom, pendant mes études à l’ETNA. En équipe, j’y ai créé des plateformes web et des applications mobiles pour des entreprises : outils internes, plannings, rapports, applications publiées sur l’App Store.</p>
        <p>En parallèle, j’ai mené mes propres projets de bout en bout, seul : un site de réservation, une application iPhone publiée sur l’App Store, une application d’organisation installable sur téléphone.</p>
        <p>Depuis septembre 2026, je suis à mon compte en ${AREA}. Je travaille directement avec vous : vous avez un seul interlocuteur, qui vous explique les choses simplement et reste joignable après la mise en ligne.</p>
        <ul class="facts">
          <li>${icon('pin')}${AREA}</li>
          <li>${icon('check')}Près de 3 ans en entreprise</li>
          <li>${icon('mobile')}Applications publiées sur l’App Store</li>
          <li>${icon('chat')}${bio.languages.map(l => l.label).join(', ')}</li>
        </ul>
        <p class="about-page__cv"><a class="btn btn--sm" href="${CV_URL}" target="_blank" rel="noopener">${icon('download')}Télécharger mon CV (PDF)</a></p>
      </section>
      <section aria-labelledby="parcours" class="tl">
        <h2 id="parcours">Mon parcours</h2>
        <ol class="tl__list">${timeline.map(t => `
          <li><span class="tl__d">${esc(t.date)}</span><strong>${esc(t.title)}</strong>${t.place ? `<span class="tl__p">${esc(t.place)}</span>` : ''}</li>`).join('')}
        </ol>
      </section>
      <section aria-labelledby="tech-t" class="about-page__tech">
        <h2 id="tech-t">Pour les curieux : les technologies que j’utilise</h2>
        <p>Vous n’avez pas besoin de les connaître : je choisis l’outil adapté à votre projet.</p>
        <details class="more">
          <summary>Voir la liste${icon('chevron', 'ico faq__chev')}</summary>
          <dl class="techgroups">${groups.map(g => `
            <div><dt>${esc(g.label)}</dt><dd><ul class="techs">${g.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul></dd></div>`).join('')}
          </dl>
        </details>
      </section>
      <aside class="adv" aria-labelledby="adv-t">
        <span class="adv__ico">${icon('gamepad')}</span>
        <div>
          <h2 class="adv__t" id="adv-t">Découvrez mon univers en mode aventure</h2>
          <p>Un petit jeu dans le navigateur : vous explorez une ville et découvrez mon parcours et mes projets. Son conseillé, environ 5 minutes.</p>
        </div>
        <a class="btn btn--sm" href="/aventure" data-switch-adventure>Lancer le mode aventure${icon('arrow')}</a>
      </aside>
    </div>
${ctaBand('On travaille ensemble ?', 'Racontez-moi votre activité et ce qui vous manque aujourd’hui. Le premier échange est gratuit.')}`;
  const jsonld = graph(page, { '@type': 'AboutPage', name: page.title, description: page.description, mainEntity: { '@id': PERSON_ID } });
  return [page, shell(page, { main, jsonld })];
}

// ══════════════════════════════════════════════════════
// CONTACT
// ══════════════════════════════════════════════════════
function contactPage() {
  const page = {
    key: 'contact', path: 'contact', file: 'contact.html',
    title: `Contact · Appel, rendez-vous, devis gratuit · ${NAME}`,
    description: `Contacter ${NAME}, ${JOB.toLowerCase()} en ${AREA} : téléphone ${TEL_LOCAL}, rendez-vous en ligne, Instagram ${IG_HANDLE}, e-mail ou formulaire. Premier échange gratuit.`,
    crumbs: [{ name: 'Contact', path: 'contact' }],
  };
  // Le formulaire au centre, les six moyens de contact en bulles autour :
  // trois à gauche, trois à droite (ordinateur) ; trois au-dessus, trois
  // en dessous (téléphone), les plus directs en premier.
  const ways = contactWays();
  if (ways.length !== 6) throw new Error('contact : 6 bulles attendues (TikTok manquant ?)');
  const orb = (w, i) => `
          <li style="--i:${i}"><a class="orb orb--${w.key}" href="${esc(w.href)}"${w.ext ? ' target="_blank" rel="noopener"' : ''}>
            <span class="orb__core">${icon(w.ic)}</span>
            <span class="orb__l">${esc(w.label)}</span>
            <span class="orb__v">${esc(w.orb || w.value)}</span>
          </a></li>`;
  const main = `${pageHead('Contact', 'Parlons de votre projet', 'Un premier échange gratuit et sans engagement. Choisissez le moyen le plus simple pour vous : je vous réponds sous 48 h. Joignable ' + biz.hours.text + '.')}
    <div class="wrap orbit">
      <span class="orbit__ring" aria-hidden="true"></span>
      <h2 class="sr-only" id="ways-t">Me joindre directement</h2>
      <ul class="orbit__side orbit__side--l" aria-labelledby="ways-t">${ways.slice(0, 3).map(orb).join('')}
      </ul>
      <section class="form-card orbit__form" aria-labelledby="form-t">
        <h2 class="block__t" id="form-t">Envoyer un message</h2>
        <p class="form-card__lead">Quelques lignes suffisent. Je vous réponds par e-mail ou par téléphone.</p>
        <form class="cform" id="contact-form" action="${MAIL_HREF}" method="post" enctype="text/plain">
          <label class="field"><span>Nom</span><input type="text" name="from_name" autocomplete="name" placeholder="Prénom Nom" required></label>
          <label class="field"><span>E-mail</span><input type="email" name="from_email" autocomplete="email" placeholder="vous@exemple.fr" required></label>
          <label class="field"><span>Téléphone <small>(facultatif)</small></span><input type="tel" name="from_phone" autocomplete="tel" placeholder="06 12 34 56 78"></label>
          <label class="field"><span>Votre message</span><textarea name="message" rows="5" placeholder="Bonjour, j’ai un salon de coiffure et je voudrais…" required></textarea></label>
          <button type="submit" class="btn btn--cta">Envoyer${icon('arrow')}</button>
          <p class="cform__note">Vos coordonnées servent uniquement à vous répondre. <a href="/confidentialite">Confidentialité</a></p>
          <p class="form-status" role="status" aria-live="polite"></p>
        </form>
        <p class="contact__devis">Vous préférez décrire votre projet étape par étape ? <a class="text-link" href="/devis">Demander un devis${icon('arrow')}</a></p>
      </section>
      <ul class="orbit__side orbit__side--r" aria-labelledby="ways-t">${ways.slice(3).map((w, i) => orb(w, i + 3)).join('')}
      </ul>
    </div>`;
  const jsonld = graph(page, { '@type': 'ContactPage', name: page.title, description: page.description, mainEntity: { '@id': BUSINESS_ID } });
  return [page, shell(page, { main, jsonld, scripts: ['/js/contact-form.js'] })];
}

// ══════════════════════════════════════════════════════
// RENDEZ-VOUS TÉLÉPHONIQUE (créneaux affichés par js/rendez-vous.js,
// fournis par l'application ../rdv, reliée à Google Agenda)
// ══════════════════════════════════════════════════════
function rdvPage() {
  const page = {
    key: 'rendez-vous', path: 'rendez-vous', file: 'rendez-vous.html',
    title: `Prendre rendez-vous par téléphone · ${NAME}`,
    description: `Réservez un appel gratuit avec ${NAME}, ${JOB.toLowerCase()} en ${AREA} : choisissez un créneau libre dans les 7 jours, laissez votre nom et votre numéro.`,
    crumbs: [{ name: 'Rendez-vous', path: 'rendez-vous' }],
  };
  const main = `${pageHead('Rendez-vous', 'Réservez un appel', 'Choisissez un créneau libre dans les 7 jours : je vous appelle à l’heure dite. Gratuit et sans engagement.')}
    <div class="wrap rdv">
      <section class="form-card rdv__card" id="rdv" aria-label="Choisir un créneau">
        <noscript><p>La réservation en ligne a besoin de JavaScript. Appelez-moi directement au <a href="${TEL_HREF}">${esc(TEL_LOCAL)}</a>.</p></noscript>
        <p class="rdv__wait js-only" data-rdv-wait role="status">Recherche des créneaux libres…</p>
        <div class="rdv__off" data-rdv-off hidden>
          <p data-rdv-off-text></p>
          <p class="rdv__btns"><a class="btn btn--cta" href="${TEL_HREF}">${icon('phone')}Appeler le ${esc(TEL_LOCAL)}</a><button type="button" class="btn" data-rdv-retry>Réessayer</button></p>
        </div>
        <form class="rdv__form" data-rdv-form hidden novalidate>
          <fieldset class="rdv__days"><legend>Quel jour ?</legend><div class="rdv__strip" data-rdv-days></div></fieldset>
          <fieldset class="rdv__hours" aria-live="polite"><legend>À quelle heure ?</legend><div data-rdv-hours></div></fieldset>
          <p class="form-status" data-rdv-status role="alert"></p>
          <div class="rdv__who" data-rdv-who hidden>
            <p class="rdv__pick" data-rdv-pick aria-live="polite"></p>
            <label class="field"><span>Votre nom</span><input type="text" name="nom" autocomplete="name" maxlength="60" placeholder="Prénom Nom" required></label>
            <label class="field"><span>Votre numéro de téléphone</span><input type="tel" name="telephone" autocomplete="tel" maxlength="30" placeholder="06 12 34 56 78" required></label>
            <label class="rdv__trap" aria-hidden="true">Ne pas remplir<input type="text" name="site" tabindex="-1" autocomplete="off"></label>
            <button type="submit" class="btn btn--cta btn--lg">Demander ce rendez-vous</button>
            <p class="cform__note">Je confirme chaque demande moi-même, par SMS ou par téléphone. Votre nom et votre numéro servent uniquement à ce rendez-vous. <a href="/confidentialite">Confidentialité</a></p>
          </div>
        </form>
        <div class="rdv__done" data-rdv-done tabindex="-1" hidden>
          <h2 class="block__t" data-rdv-done-t></h2>
          <p class="rdv__when" data-rdv-done-when></p>
          <p data-rdv-done-text></p>
          <p class="rdv__btns" data-rdv-go><button type="button" class="btn" data-rdv-again>Choisir un autre créneau</button><button type="button" class="btn" data-rdv-cancel>Annuler ou changer de créneau</button><a class="btn btn--ghost" href="${TEL_HREF}">${icon('phone')}${esc(TEL_LOCAL)}</a></p>
          <div class="rdv__sure" data-rdv-sure hidden>
            <p>Ce rendez-vous sera annulé, puis vous pourrez en choisir un autre si vous le souhaitez.</p>
            <p class="rdv__btns"><button type="button" class="btn btn--cta" data-rdv-yes>Oui, l’annuler</button><button type="button" class="btn" data-rdv-no>Le garder</button></p>
          </div>
          <p class="form-status is-error" data-rdv-done-err role="alert"></p>
        </div>
      </section>
    </div>`;
  const jsonld = graph(page, { '@type': 'ContactPage', name: page.title, description: page.description, mainEntity: { '@id': BUSINESS_ID } });
  return [page, shell(page, { main, jsonld, keepMode: true, css: ['/css/rendez-vous.css'], scripts: ['/js/rendez-vous.js'] })];
}

// ══════════════════════════════════════════════════════
// DEVIS, AVIS, 404 (contenu rendu par leurs scripts)
// ══════════════════════════════════════════════════════
function devisPage() {
  const page = {
    key: 'devis', path: 'devis', file: 'devis.html',
    title: `Demander un devis gratuit · ${NAME}, ${JOB.toLowerCase()}`,
    description: `Décrivez votre projet en quelques clics (type, besoin, budget) : ${NAME}, ${JOB.toLowerCase()} en ${AREA}, vous répond sous 48 h avec une proposition. Gratuit et sans engagement.`,
    crumbs: [{ name: 'Devis', path: 'devis' }],
  };
  const main = `
    <div class="wrap wizard">
      <div class="progress" id="progress">
        <span class="progress__label" id="progress-label">Étape 1 / 5</span>
        <span class="progress__track"><span class="progress__fill" id="progress-fill" style="width:20%"></span></span>
      </div>
      <div id="wizard" aria-live="polite">
        <noscript>
          <h1 class="step__title">Demander un devis</h1>
          <p class="step__help">Ce formulaire a besoin de JavaScript. Décrivez votre projet par e-mail à <a href="${MAIL_HREF}?subject=Demande%20de%20devis">${esc(contact.email)}</a>, ou appelez le <a href="${TEL_HREF}">${esc(TEL_LOCAL)}</a>.</p>
        </noscript>
      </div>
      <p class="wizard__alt">Plus simple pour vous ? <a href="${TEL_HREF}">Appelez le ${esc(TEL_LOCAL)}</a> ou <a href="${RDV_HREF}">réservez un appel</a>.</p>
    </div>`;
  return [page, shell(page, { main, jsonld: graph(page, { name: page.title, description: page.description }), keepMode: true, css: ['/css/annexe.css'], scripts: ['/js/contact-form.js', '/js/devis.js'] })];
}

function avisPage() {
  const page = {
    key: 'avis', path: 'avis', file: 'avis.html', robots: 'noindex, follow',
    title: `Donner votre avis · ${NAME}`,
    description: `Vous avez travaillé avec ${NAME} ? Partagez votre expérience sur Google.`,
  };
  const main = `
    <div class="wrap review-page">
      <section class="step done" data-review-page>
        <h1 class="step__title">Nous avons travaillé ensemble ?</h1>
        <p class="step__help">Merci pour votre confiance. Si vous le souhaitez, vous pouvez partager votre expérience sur Google : quelques lignes sincères, positives ou non, aident d’autres personnes à savoir à quoi s’attendre.</p>
        <p data-review-ready hidden><a class="btn btn--cta" data-review-go href="#">Donner mon avis sur Google</a></p>
        <p class="step__help" data-review-pending>Le lien vers Google sera bientôt disponible.</p>
        <p class="review-page__note">Le lien ouvre Google dans un nouvel onglet. Rien n’est demandé en échange, et rien ne vous y oblige.</p>
        <p class="review-page__note">Vous n’avez pas encore travaillé avec moi ? Cette page ne vous concerne pas : <a class="inline-link" href="/contact">écrivez-moi plutôt</a>.</p>
      </section>
    </div>`;
  return [page, shell(page, { main, keepMode: true, css: ['/css/annexe.css'] })];
}

function notFoundPage() {
  const page = {
    key: '404', path: '404', file: '404.html', robots: 'noindex',
    title: `Page introuvable · ${NAME}`,
    description: 'Cette page n’existe pas ou a changé d’adresse.',
  };
  const main = `
    <div class="wrap lost">
      <p class="lost__code" aria-hidden="true">404</p>
      <h1 class="phead__t">${bw('Cette page n’existe pas')}</h1>
      <p class="phead__lead">Elle a peut-être changé d’adresse. Voici les pages les plus utiles :</p>
      <p class="lost__btns"><a class="btn btn--cta" href="/">Accueil</a><a class="btn" href="/realisations">Réalisations</a><a class="btn" href="/tarifs">Tarifs</a><a class="btn" href="/contact">Contact</a></p>
    </div>`;
  return [page, shell(page, { main })];
}

// ══════════════════════════════════════════════════════
// MENTIONS LÉGALES, CONFIDENTIALITÉ
// ══════════════════════════════════════════════════════
const HOST = {
  name: 'Cloudflare, Inc.',
  address: '101 Townsend St, San Francisco, CA 94107, États-Unis',
  phone: '+1 888 993 5273',
  url: 'https://www.cloudflare.com',
};

function legalPage() {
  const page = {
    key: 'mentions-legales', path: 'mentions-legales', file: 'mentions-legales.html',
    title: `Mentions légales · ${NAME}`,
    description: `Mentions légales du site ${SITE_URL.replace(/^https:\/\/|\/$/g, '')} : éditeur, statut, SIRET, hébergeur.`,
    crumbs: [{ name: 'Mentions légales', path: 'mentions-legales' }],
  };
  const main = `${pageHead('', 'Mentions légales', `Dernière mise à jour : 30 octobre 2026.`)}
    <div class="wrap prose legal">
      <h2>Éditeur du site</h2>
      <dl class="legal__dl">
        <div><dt>Nom</dt><dd>${esc(biz.legalName)}</dd></div>
        <div><dt>Statut</dt><dd>${esc(biz.status)}</dd></div>
        <div><dt>SIREN</dt><dd>${esc(biz.siren)}</dd></div>
        <div><dt>SIRET</dt><dd>${esc(biz.siret)}</dd></div>
        <div><dt>Code APE</dt><dd>${esc(biz.ape)}</dd></div>
        <div><dt>Adresse</dt><dd>${biz.address.map(esc).join('<br>')}</dd></div>
        <div><dt>E-mail</dt><dd><a href="${MAIL_HREF}">${esc(contact.email)}</a></dd></div>
        <div><dt>Téléphone</dt><dd><a href="${TEL_HREF}">${esc(TEL_LOCAL)}</a></dd></div>
        <div><dt>TVA</dt><dd>${esc(biz.vat)}</dd></div>
        <div><dt>Directeur de la publication</dt><dd>${esc(biz.legalName)}</dd></div>
      </dl>
      <h2>Hébergement</h2>
      <p>${esc(HOST.name)}, ${esc(HOST.address)}. Téléphone : ${esc(HOST.phone)}. Site : <a href="${HOST.url}" target="_blank" rel="noopener">cloudflare.com</a>.</p>
      <h2>Propriété intellectuelle</h2>
      <p>Les textes, le logo et les illustrations de ce site appartiennent à ${esc(biz.legalName)}, sauf mention contraire. Toute reproduction sans accord écrit est interdite. Les noms et les captures des projets présentés restent la propriété de leurs titulaires respectifs.</p>
      <h2>Données personnelles et cookies</h2>
      <p>Voir la page <a href="/confidentialite">Confidentialité</a>. Vous pouvez modifier votre choix sur les cookies à tout moment : <a href="#cookies" role="button" data-consent-open>gérer les cookies</a>.</p>
      <h2>Clientèle</h2>
      <p>${PRO_ONLY} : ${PRO_WHO}. Je ne travaille pas avec les particuliers.</p>
    </div>`;
  return [page, shell(page, { main, jsonld: graph(page, { name: page.title, description: page.description }) })];
}

function privacyPage() {
  const page = {
    key: 'confidentialite', path: 'confidentialite', file: 'confidentialite.html',
    title: `Confidentialité et cookies · ${NAME}`,
    description: 'Quelles données le site traite (formulaires, mesure d’audience), pourquoi, combien de temps, et comment exercer vos droits.',
    crumbs: [{ name: 'Confidentialité', path: 'confidentialite' }],
  };
  const main = `${pageHead('', 'Confidentialité et cookies', 'Ce que le site fait de vos données, en clair. Dernière mise à jour : 14 décembre 2026.')}
    <div class="wrap prose legal">
      <h2>Qui est responsable de vos données</h2>
      <p>${esc(biz.legalName)}, ${esc(biz.status.toLowerCase())}, SIRET ${esc(biz.siret)}, ${biz.address.map(esc).join(', ')}. Contact : <a href="${MAIL_HREF}">${esc(contact.email)}</a>.</p>

      <h2>Les données traitées, et pourquoi</h2>
      <div class="table"><table>
        <thead><tr><th>Quand</th><th>Données</th><th>Pourquoi</th><th>Base légale</th><th>Durée</th></tr></thead>
        <tbody>
          <tr><td>Formulaire de contact</td><td>Nom, e-mail, téléphone (facultatif), message</td><td>Vous répondre</td><td>Mesures précontractuelles prises à votre demande</td><td>3 ans après notre dernier échange</td></tr>
          <tr><td>Rendez-vous téléphonique</td><td>Nom, numéro de téléphone, créneau choisi. Votre adresse IP, transformée en empreinte, pour limiter les envois abusifs</td><td>Vous rappeler à l’heure convenue</td><td>Mesures précontractuelles prises à votre demande (empreinte : intérêt légitime, sécurité)</td><td>6 mois dans l’outil de réservation, 3 ans au plus après notre dernier échange dans mon agenda. Empreinte : 3 jours au plus</td></tr>
          <tr><td>Demande de devis (formulaire ou mini-jeu)</td><td>Prénom, nom, e-mail, téléphone (facultatif), message, réponses aux questions (type de projet, besoin, budget…)</td><td>Étudier votre projet et vous faire une proposition</td><td>Mesures précontractuelles prises à votre demande</td><td>3 ans après notre dernier échange ; si vous devenez client, durée légale de conservation des documents comptables</td></tr>
          <tr><td>Mesure d’audience, seulement si vous l’acceptez</td><td>Pages vues, clics sur un moyen de contact, envoi d’un formulaire (jamais son contenu), identifiant de cookie, données techniques du navigateur</td><td>Savoir quelles pages sont utiles</td><td>Votre consentement</td><td>Cookies : 13 mois au plus. Données dans Google Analytics : 14 mois au plus</td></tr>
          <tr><td>Fonctionnement du site</td><td>Réglages enregistrés dans votre navigateur (voir plus bas)</td><td>Brouillon de devis, progression du mode aventure, votre choix sur les cookies</td><td>Nécessaires au fonctionnement</td><td>Voir le tableau des cookies</td></tr>
        </tbody>
      </table></div>
      <p>Le contenu des formulaires n’est jamais envoyé à Google Analytics.</p>

      <h2>Qui reçoit ces données</h2>
      <ul>
        <li><strong>EmailJS</strong> (EmailJS Pte. Ltd., Singapour) : achemine les messages des formulaires jusqu’à ma boîte e-mail.</li>
        <li><strong>Google (Gmail)</strong> : ma messagerie, où les messages sont reçus et conservés.</li>
        <li><strong>Google Agenda</strong> : mon agenda, où un rendez-vous confirmé est inscrit avec votre nom et votre numéro.</li>
        <li><strong>Google Analytics</strong> (Google Ireland Ltd) : mesure d’audience, uniquement après votre accord.</li>
        <li><strong>Cloudflare</strong> : hébergement et distribution du site (adresse IP, journaux techniques), hébergement de l’outil de réservation des rendez-vous, transmission vers ma messagerie des e-mails envoyés à ${esc(contact.email)}.</li>
        <li><strong>jsDelivr</strong> : fournit le petit programme d’envoi des formulaires, chargé quand vous commencez à en remplir un.</li>
      </ul>
      <p>Certains de ces prestataires peuvent traiter des données hors de l’Union européenne, notamment aux États-Unis. Google et Cloudflare adhèrent au cadre de protection des données UE-États-Unis (Data Privacy Framework). Les serveurs d’EmailJS sont situés aux États-Unis : ce transfert est encadré par les clauses contractuelles types de la Commission européenne.</p>
      <p>Vos données ne sont ni vendues, ni louées, ni utilisées pour de la publicité.</p>

      <h2 id="cookies">Cookies et stockage dans votre navigateur</h2>
      <div class="table"><table>
        <thead><tr><th>Nom</th><th>Rôle</th><th>Durée</th><th>Accord demandé</th></tr></thead>
        <tbody>
          <tr><td>_ga, _ga_*</td><td>Mesure d’audience Google Analytics</td><td>13 mois au plus</td><td>Oui</td></tr>
          <tr><td>drame.consent</td><td>Votre choix sur les cookies</td><td>6 mois, puis redemandé</td><td>Non</td></tr>
          <tr><td>drame.portfolio.mode, drame.aventure.save</td><td>Dernier mode utilisé, progression du mode aventure</td><td>Jusqu’à ce que vous les effaciez</td><td>Non</td></tr>
          <tr><td>drame.reviews</td><td>Rappel discret pour un client invité à laisser un avis</td><td>Jusqu’à ce que vous l’effaciez</td><td>Non</td></tr>
          <tr><td>drame.rdv</td><td>Suivi de votre demande de rendez-vous, pour vous montrer si elle est confirmée</td><td>Jusqu’à l’heure du rendez-vous, effacé à votre visite suivante de la page</td><td>Non</td></tr>
          <tr><td>drame.buildproject et autres réglages de session</td><td>Brouillon de demande de devis, navigation</td><td>Fermeture de l’onglet</td><td>Non</td></tr>
        </tbody>
      </table></div>
      <p>Vous pouvez changer d’avis à tout moment : <a href="#cookies" role="button" data-consent-open>gérer les cookies</a>.</p>

      <h2>Vos droits</h2>
      <p>Vous pouvez demander à accéder à vos données, les corriger, les effacer, en limiter l’usage, vous opposer à leur traitement ou les récupérer. Écrivez à <a href="${MAIL_HREF}">${esc(contact.email)}</a> : je vous réponds sous un mois. Si vous estimez que vos droits ne sont pas respectés, vous pouvez saisir la CNIL (<a href="https://www.cnil.fr" target="_blank" rel="noopener">cnil.fr</a>).</p>
    </div>`;
  return [page, shell(page, { main, jsonld: graph(page, { name: page.title, description: page.description }) })];
}

// ── Écriture ───────────────────────────────────────────
function writePage(file, html) {
  const out = join(ROOT, file);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
}

// Pages de projets : le dossier est réécrit en entier (un projet retiré de
// museum.js ne laisse pas de page orpheline).
rmSync(join(ROOT, 'realisations'), { recursive: true, force: true });

const built = [
  homePage(), realisationsPage(), ...ordered.map(projectPage), tarifsPage(), ...[...SERVICE_PAGES, ...TRADE_PAGES].map(servicePage), aproposPage(), contactPage(),
  rdvPage(), devisPage(), avisPage(), legalPage(), privacyPage(), notFoundPage(),
];
for (const [page, html] of built) {
  if ((html.match(/<h1[\s>]/g) || []).length > 1) throw new Error(`${page.file} : plusieurs <h1>`);
  if (/\u2014/.test(html)) throw new Error(`${page.file} : tiret cadratin interdit`);
  writePage(page.file, html);
}

// Liste des pages pour Vite (vite.config.js) et le plan du site (sitemap.mjs).
writeFileSync(join(ROOT, 'scripts/pages.json'), JSON.stringify(built.map(([p]) => ({
  file: p.file, path: p.path, index: !/noindex/.test(p.robots || '') && p.key !== '404',
})), null, 2) + '\n');

console.log(`Site régénéré : ${built.length} pages (dont ${ordered.length} projets, ${featured.length} à la une), ${offers.length} offres, ${T.SERVICES.length} prestations.`);
