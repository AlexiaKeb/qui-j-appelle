# Qui j'appelle ?

Le bon numéro à appeler selon la situation, avec le prix, les horaires et les premiers gestes.

- `donnees.js` : toutes les fiches, les numéros, les sources. C'est le seul fichier à modifier pour changer un numéro.
- `node outils/construire.mjs` : à lancer après chaque modification. Refabrique les pages de `numero/`, la présentation, les pages légales, le plan du site, et change la version.
- `admin/` : statistiques. Les fiches « Violences » et « Besoin de parler » ne sont jamais comptées.
- La fenêtre Agent Estimation tient sur une ligne, entre `<!--PUB-->` et `<!--/PUB-->`. `sansPub` dans `donnees.js` l'interdit sur une fiche.

## Mise en ligne

1. Rendre le dépôt public, puis Settings > Pages > branche `main`, dossier `/`.
2. Statistiques : coller le contenu de `outils/regles-firestore.txt` dans les règles Firestore du projet « À qui le tour ? », juste avant `match /homes/{h}`.
3. Déclarer `sitemap.xml` dans la Search Console.

## Tous les six mois

Recontrôler les numéros, puis changer `verifie` en haut de `donnees.js`.

Pictogrammes : Phosphor Icons, licence MIT.
