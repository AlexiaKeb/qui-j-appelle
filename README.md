# Qui j'appelle ?

Le bon numéro à appeler selon la situation, avec le prix, les horaires et les premiers gestes.

- `donnees.js` : toutes les fiches, les numéros, les sources. C'est le seul fichier à modifier pour changer un numéro.
- `node outils/construire.mjs` : à lancer après chaque modification. Refabrique les pages de `numero/`, la présentation, les pages légales, le plan du site, et change la version.
- `admin/` : statistiques. Les fiches « Violences » et « Besoin de parler » ne sont jamais comptées.
- La fenêtre Agent Estimation tient sur une ligne, entre `<!--PUB-->` et `<!--/PUB-->`. `sansPub` dans `donnees.js` l'interdit sur une fiche.

## Mise en ligne sur quijappelle.fr

1. Acheter quijappelle.fr, déposé en tant que particulier (coordonnées masquées dans le registre).
2. Dans `outils/construire.mjs`, changer `SITE` et `PROVISOIRE`, relancer le script, puis Settings > Pages > domaine `quijappelle.fr`. En attendant, le site est sur https://alexiakeb.github.io/quijappelle/.
3. Zone DNS : quatre entrées A sur `@` (185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153) et un CNAME `www` vers `alexiakeb.github.io.`. Retirer les autres entrées A et AAAA de `@`. Puis cocher « Enforce HTTPS ».
4. Statistiques, projet Firebase « À qui le tour ? » : coller `outils/regles-firestore.txt` dans les règles Firestore, juste avant `match /homes/{h}`, et ajouter `quijappelle.fr` aux domaines autorisés (Authentication > Settings).
5. Vérifier la fenêtre Agent Estimation, puis déclarer `sitemap.xml` dans la Search Console.

## Tous les six mois

Recontrôler les numéros, puis changer `verifie` en haut de `donnees.js`.

Pictogrammes : Phosphor Icons, licence MIT.
