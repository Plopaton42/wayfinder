# Wayfinder

Un petit site statique qui aide à trouver le bon dashboard dans une bibliothèque d'outils d'analyse. Il propose deux vues : un **guide** pas à pas (thème, précision, dashboard) et un **explorateur** en colonnes. Une **barre de questions** reconnaît les questions courantes et y répond par un texte rédigé à l'avance.

Il n'y a pas d'IA : les réponses viennent d'une base de questions écrites à la main, chacune avec ses mots-clés. La recherche classique gère les synonymes, les débuts de mots et les fautes de frappe.

## Données privées

Le contenu réel (noms, liens, questions) n'est jamais publié en clair. Il est chiffré dans `data/vault.json` (AES-GCM 256, clé dérivée du code d'accès par PBKDF2-SHA256). Sans le code, la page affiche seulement un écran de connexion, et le dépôt ne contient aucun lien ni aucun nom.

```
data/
  vault.json      le coffre chiffré, seul fichier de données commité
  private/        les données en clair, sur votre machine uniquement (ignoré par git)
  example/        un faux jeu de données, pour comprendre le format et tester
```

## Structure du code

```
index.html                 la page, sans logique ni contenu
assets/css/                base, mise en page, recherche, guide, explorateur, écran d'accès
assets/js/
  boot.js                  ouvre le coffre puis charge les scripts dans l'ordre
  core/                    langues, état, outils, catalogue (données + catégories vides)
  search/                  moteur de recherche, reconnaissance des questions
  views/                   le guide, l'explorateur
  ui/searchbar.js          complétion, suggestions, clavier
  main.js                  coque, rendu, événements
scripts/
  validate.mjs             vérifie la cohérence des données
  vault.mjs                chiffre, déchiffre, vérifie le coffre
.github/workflows/         vérification puis publication sur GitHub Pages
```

## Modifier le contenu

1. Récupérer les données en clair, une seule fois par machine :

   ```bash
   node scripts/vault.mjs decrypt
   ```

2. Modifier les fichiers de `data/private/`. Le format est le même que dans `data/example/`.

3. Vérifier, puis rechiffrer :

   ```bash
   node scripts/validate.mjs
   node scripts/vault.mjs encrypt
   ```

4. Committer `data/vault.json` et pousser.

Le code d'accès est demandé au clavier ou lu dans la variable `VAULT_KEY`. Pour changer de code, il suffit de rechiffrer avec le nouveau.

**Un dashboard** est une entrée de `dashboards.json` avec `id`, `title`, `pole`, `zone`, `tool`, `url` (https), `description` et `keywords`. Si son titre correspond à une catégorie de `map.json` dans le même pôle, la catégorie vide disparaît d'elle-même.

**Une question** est une entrée de `questions.json` avec `question`, `variants`, `keywords`, `targets` et `answer`. Une cible peut être :

* l'`id` d'un dashboard (`d02`) ;
* une catégorie vide (`slot:ventes:Panier moyen`) ;
* une zone entière (`zone:ventes:Ventes`).

La réponse s'affiche quand on pose une vraie question, avec un mot interrogatif, un point d'interrogation ou au moins trois mots. Un mot seul lance la recherche classique, et la question est alors proposée en suggestion.

**Les synonymes** sont des groupes de mots en minuscules et sans accents, dans `synonyms.json`. Un groupe peut mélanger les langues : une recherche trouve alors la catégorie quelle que soit la langue employée.

**Les langues.** L'interface existe en français, néerlandais, italien, espagnol et portugais. Le choix se fait dans la capsule en haut à droite (ou sur l'écran d'accès) et reste mémorisé ; sans choix, la langue du navigateur est prise, sinon le français. Les textes de l'interface sont dans `assets/js/core/i18n.js`. Le contenu traduit est dans `i18n.json`, une entrée par langue :

* `terms` : la traduction d'un texte exact du contenu (nom de pôle, zone, catégorie, description, thème) ;
* `questions` : les questions dans le même ordre que `questions.json`, avec `question`, `variants`, `keywords` et `answer`. Les cibles restent celles de la version française.

Un texte sans traduction s'affiche en français. Les titres des dashboards ne sont pas traduits.

## Lancer en local

```bash
python3 -m http.server 8000
```

* `http://localhost:8000` : la version publiée, avec le code d'accès ;
* `http://localhost:8000/?local` : les données en clair de `data/private/` ;
* `http://localhost:8000/?demo` : le faux jeu de données.

## Publication

Chaque push sur `main` vérifie les données puis publie le site sur GitHub Pages. Si le secret `VAULT_KEY` est défini dans les réglages du dépôt, la vérification ouvre aussi le coffre. Le site est exclu des moteurs de recherche (`robots.txt` et balise `noindex`).
