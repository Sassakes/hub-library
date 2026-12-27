# The Hub

Le site d'apprentissage de GexDash : [thehub.gexdash.app](https://thehub.gexdash.app). Soixante-quatre leçons,
presque toutes avec leur film, et un glossaire, en français, anglais, espagnol et allemand.

Next.js 14 (App Router), JavaScript, Vercel Blob (l'ordre des leçons et les modules envoyés), Redis Upstash (un compteur).
Aucune base de données. **Ce dépôt est public : jamais un secret ici.**

## Le plan du site

| Page | Ce qu'elle fait |
|---|---|
| `/fr` | commencer, reprendre, ou choisir un parcours. Rien d'autre : aucune liste de leçons |
| `/fr/tracks/<parcours>` | un parcours : ses leçons dans l'ordre, ses étapes repliées, sa progression |
| `/fr/<leçon>` | une leçon |
| `/fr/glossary` | le glossaire |

L'accueil range les parcours par ce que cherche le lecteur (`group` dans `lib/curriculum.js` : il débute, il veut comprendre, il
veut pratiquer). Un parcours de plus s'y ajoute tout seul ; il lui faut une phrase courte (`line`) et un film.

## Comment ça marche

1. **Une leçon est un module** : un fichier `.html`, les quatre langues dedans. Elle vient de `content/modules` (ce
   dépôt) ou de l'admin, qui garde aussi l'ordre et les catégories dans Vercel Blob. Des deux, la plus récente gagne
   (`lib/content.js`).
2. **`lib/lesson.js` le lit** : il garde la langue demandée, retire l'habillage du module (barre, sélecteur, pied),
   dessine et numérote les figures, explique les sigles, lie les leçons qui se citent, borne la feuille de style du
   module à `.lesson`.
3. **La page l'écrit** (`app/(site)/[lang]/[slug]/page.js`), dans l'habillage du site (`app/lesson.css`). Elle se
   fabrique à sa première visite puis se sert toute faite ; une sauvegarde dans l'admin la refait.

Un module construit autrement (ni `h1` ni `h2`) s'affiche en iframe, comme avant. Rien n'est jamais réécrit dans le
fichier envoyé.

| Fichier | Rôle |
|---|---|
| `lib/curriculum.js` | adresse, titre et résumé de chaque leçon et de chaque parcours, quatre langues |
| `content/modules/` | les leçons tenues dans le dépôt ; `lib/content.js` dit lesquelles, et leur date |
| `lib/lesson.js` | un module → une leçon |
| `lib/figures/` | les figures, en SVG : une fonction par figure, dessinée large puis étroite, quatre langues |
| `lib/films.js`, `films/` | les films : leurs étapes et leurs phrases, puis les sources qui les dessinent |
| `lib/film-player.js` | le lecteur, en tête de leçon et dans les chapitres |
| `lib/desk.js`, `lib/desk-films.js` | le parcours « Le desk order flow » : ses leçons, ses étapes, ses films tournés dans l'app |
| `lib/setups.js`, `lib/setup-films.js` | le parcours « Setups order flow » : lire la tape, six setups d'order flow, six croisements avec le gamma, et leurs films |
| `lib/desk-quiz.js`, `lib/setup-quiz.js`, `lib/quiz-player.js` | les deux salles d'entraînement : huit situations filmées chacune, à trancher, et les photos de l'app |
| `components/opening.js` | le film de l'accueil, une phrase à la fois |
| `components/rows.js` | la liste des leçons d'un parcours, étape par étape |
| `components/track-film.js` | l'aperçu d'un parcours ou de la leçon suivante ; il change avec la ligne survolée |
| `lib/og.js` | l'image de partage : une image du film à droite, le titre à gauche |
| `lib/glossary.js` | les sigles, leur définition, et la fiche du glossaire qui les développe |
| `lib/i18n-dict.js` | tous les textes du site |
| `lib/fit-text.js` | règle une figure à l'écran : textes agrandis, marges vides rendues au dessin, défilement si besoin |
| `lib/tips.js` | la bulle d'un sigle (souris, clavier, doigt) |
| `lib/progress.js` | la progression, gardée sur l'appareil (`localStorage.gexHub`), jamais envoyée ; la page lui donne la liste des leçons (`components/lesson-list.js`) |
| `lib/typo.js`, `lib/sides.js` | les espaces insécables et les guillemets de chaque langue ; gauche et droite, ou haut et bas |
| `app/site.css`, `app/home.css`, `app/lesson.css`, `app/figure.css`, `app/film.css`, `app/desk.css` | l'habillage ; `app/(admin)/admin/admin.css` pour l'admin |

## Corriger une leçon

- **Dans le dépôt** : modifier `content/modules/<slug>.html`, avancer `CONTENT_DATE` dans `lib/content.js`, `npm test`.
- **Dans l'admin**, sans déployer : « Remplacer les modules existants », avec **le même nom de fichier**. Envoyé après
  `CONTENT_DATE`, le module de l'admin repasse devant celui du dépôt, avec ses propres figures.

## Ajouter une leçon

1. L'écrire dans `content/modules`, la déclarer dans `WRITTEN` (`lib/content.js`) avec son parcours ; ou l'envoyer dans
   `/admin` et la ranger dans sa catégorie.
2. La déclarer dans `lib/curriculum.js` : une adresse, un titre et un résumé dans les quatre langues. C'est ce résumé que
   montrent la page du parcours, Google et l'image de partage.
3. Un film et des figures si elle en a : `films/README.md`, `lib/figures/`.
4. `npm test`.

Une figure s'écrit `<div data-fig="nom"></div>` dans le module. Son numéro (« Fig. 3 ») est compté par le site : ne pas
l'écrire dans la légende. « À gauche » et « à droite » deviennent « en haut » et « en bas » sur un téléphone, là où ses
deux cadres s'empilent.

Un film s'écrit `<div data-film="nom"></div>`, là où un chapitre n'a rien à montrer. Si c'est celui d'une autre leçon, le
site ajoute le lien vers elle. Une photo de l'app s'écrit `<div data-shot="nom"></div>`, une situation à trancher
`<div data-quiz="nom"></div>` (`lib/desk-quiz.js`), un signe de l'atlas `<div data-cut="nom"></div>` (`public/desk/atlas`),
un renvoi vers une leçon `<a data-to="slug">`.

## Règles

- **Même habillage que gexdash.app et le site central** : une encre, un seul bouton plein (clair) par écran, filets
  fins, rayons 12 / 10 / 8 / 6, ni icône de décor ni dégradé sur du texte. La couleur ne dit qu'une donnée.
- Les légendes nomment les couleurs des figures (« la ligne dorée », « la zone teal ») : leur teinte peut bouger, pas leur nom.
- Une adresse par langue (`/fr/…`), la même après la langue. Les anciennes (`/view/<slug>`, `/?cat=<id>`, `/fr#<parcours>`) redirigent.
- Une page publique ne lit ni cookie ni en-tête et n'écrit jamais `no-store` : elle ne serait plus statique.
- Une lecture ratée du stockage lève une erreur, elle ne rend jamais une bibliothèque vide (l'admin l'enregistrerait).
- Aucune promesse de gain ni de taux de réussite, aucun « le seul », jamais qu'un niveau « tient ». Un pourcentage se
  calcule ou se source ; sinon il ne s'écrit pas.
- Un film et une figure disent vrai : ce que montre la légende se vérifie sur le dessin.

## En local

```bash
npm install
cp .env.example .env.local   # puis BLOB_READ_WRITE_TOKEN (Vercel, Storage)
npm run dev
npm test
```

Variables Vercel : `BLOB_READ_WRITE_TOKEN`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, et pour le compteur
`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (sans elles, la ligne n'apparaît pas).

## Mot de passe de l'admin

```bash
echo -n "TonNouveauMotDePasse" | sha256sum   # → ADMIN_PASSWORD_HASH
openssl rand -hex 32                          # → SESSION_SECRET
```

Seul le hash est gardé, dans Vercel. Session signée (cookie `httpOnly`, 12 h), cinq essais par dix minutes.
