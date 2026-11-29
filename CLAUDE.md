# arphandrame.fr

Site freelance (pages statiques générées, HTML/CSS/JS + Vite) et mode aventure. Détails : `README.md`.

## Commandes
- `npm run dev` : serveur local · `npm run content` : régénère le HTML
- Vérifier : `npm test` puis `npm run build`. Si l'aventure change : `BASE=http://localhost:5173 npm run test:e2e` (serveur lancé).

## Règles
- Ne pas éditer le HTML des pages à la main, sauf `aventure.html` et `construire-projet.html`. Modifier `js/museum.js` (contenu), `js/tarifs-data.js` (prix) ou `scripts/build-site.mjs` (gabarits), puis `npm run content`.
- Jamais de tiret cadratin. Vouvoiement, sans jargon. Rien d'inventé : `[À COMPLÉTER]` si un texte manque.
- Ne jamais changer un prix sans demander.
- Un seul `<h1>` par page, contenu visible sans JavaScript ni animation.
- Garder les effets de `css/fx.css` et `js/fx.js`, l'accueil mobile court et la mise en page centrée. Thème clair unique (`css/site.css`).
- Dans `assets/`, seul `CV.pdf` est publié parmi les PDF placés à la racine du dossier : aucun document administratif.

## Mise en ligne
Un push sur `master` déploie sur Cloudflare Pages : pousser seulement si l'utilisateur le demande.
