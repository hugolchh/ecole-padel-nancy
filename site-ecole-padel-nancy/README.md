# Site de l'école de padel (Nancy)

Site statique : pas d'installation, pas de build. Vercel sert les fichiers tels quels.

## Les fichiers

- `index.html` : la page d'accueil (textes, formulaire de pré-inscription).
- `confidentialite.html` : la page sur les données personnelles.
- `style.css` : les couleurs (blanc, bleu nuit) et la mise en page.
- `app.js` : le bandeau cookies, le chargement des outils de mesure, l'envoi du formulaire.
- `config.js` : **le seul fichier à modifier pour brancher les outils** (formulaire, Google Analytics, Clarity, Vercel Analytics, e-mail de contact).
- `fonts/` : les polices, hébergées avec le site (pas d'appel à Google Fonts).

## Ce qui reste à brancher (dans `config.js`)

1. `formEndpoint` : l'adresse de l'outil qui enregistre les pré-inscriptions. Tant qu'elle est vide, le formulaire dit clairement que rien n'est enregistré.
2. `googleAnalyticsId` / `clarityId` / `vercelAnalytics` : les outils de mesure choisis. Ils ne se chargent que si le visiteur clique sur « Accepter ».
3. `contactEmail` : l'adresse écrite sur la page de confidentialité.

## À relire avant de diffuser

- La durée de conservation (12 mois) dans `confidentialite.html`.
- Les clubs de la liste du formulaire (nom et orthographe).
- Le nom : « École de padel · Nancy » est un nom de travail, à remplacer dans `index.html` et `confidentialite.html` quand le nom sera choisi.

## Mettre en ligne

1. Déposer ces fichiers dans un dépôt GitHub.
2. Sur vercel.com : Add New, Project, Import du dépôt, Framework Preset « Other », Deploy.
3. Ensuite, chaque modification enregistrée dans GitHub met le site à jour toute seule.
