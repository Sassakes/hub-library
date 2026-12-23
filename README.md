# The Hub

Le site d'apprentissage de GexDash : [thehub.gexdash.app](https://thehub.gexdash.app). Vingt leçons
illustrées et un glossaire, en français, anglais, espagnol et allemand.

Next.js 14 (App Router), JavaScript, Vercel Blob (les leçons et leur ordre), Redis Upstash (un compteur).
Aucune base de données. **Ce dépôt est public : jamais un secret ici.**

## Comment ça marche

1. **L'admin envoie un module** : un fichier `.html` autonome, les quatre langues dedans. Le fichier, son ordre et sa
   catégorie vivent dans Vercel Blob.
2. **`lib/lesson.js` le lit** : il garde la langue demandée, retire l'habillage du module (barre, sélecteur, pied),
   explique les sigles, lie les leçons qui se citent, borne la feuille de style du module à `.lesson`.
3. **La page l'écrit** (`app/(site)/[lang]/[slug]/page.js`), dans l'habillage du site (`app/lesson.css`). Elle se
   fabrique à sa première visite puis se sert toute faite ; une sauvegarde dans l'admin la refait.

Un module construit autrement (ni `h1` ni `h2`) s'affiche en iframe, comme avant. Rien n'est jamais réécrit dans le
fichier envoyé.

| Fichier | Rôle |
|---|---|
| `lib/curriculum.js` | adresse, titre et résumé de chaque leçon et de chaque parcours, quatre langues |
| `lib/lesson.js` | un module → une leçon ; les retouches de dessin (`RETOUCHES`) |
| `lib/glossary.js` | les sigles et leur définition |
| `lib/i18n-dict.js` | tous les textes du site |
| `lib/fit-text.js` | règle une figure à l'écran : textes agrandis, marges vides rendues au dessin, défilement si besoin |
| `lib/tips.js` | la bulle d'un sigle (souris, clavier, doigt) |
| `lib/progress.js` | la progression, gardée sur l'appareil (`localStorage.gexHub`), jamais envoyée |
| `app/site.css`, `app/lesson.css` | l'habillage ; `app/(admin)/admin/admin.css` pour l'admin |

## Ajouter une leçon

1. L'envoyer dans `/admin` et la ranger dans sa catégorie. Elle est en ligne, avec son slug pour adresse.
2. La déclarer dans `lib/curriculum.js` : une adresse, un titre et un résumé dans les quatre langues. C'est ce résumé que
   montrent l'accueil, Google et l'image de partage.
3. `npm test`.

Corriger une leçon : dans `/admin`, « Remplacer les modules existants », avec **le même nom de fichier**.

## Règles

- **Même habillage que gexdash.app et le site central** : une encre, un seul bouton plein (clair) par écran, filets
  fins, rayons 12 / 10 / 8 / 6, ni icône de décor ni dégradé sur du texte. La couleur ne dit qu'une donnée.
- Les légendes nomment les couleurs des figures (« la ligne dorée », « la zone teal ») : leur teinte peut bouger, pas leur nom.
- Une adresse par langue (`/fr/…`), la même après la langue. Les anciennes (`/view/<slug>`, `/?cat=<id>`) redirigent.
- Une page publique ne lit ni cookie ni en-tête et n'écrit jamais `no-store` : elle ne serait plus statique.
- Une lecture ratée du stockage lève une erreur, elle ne rend jamais une bibliothèque vide (l'admin l'enregistrerait).
- Aucune promesse de gain, aucun « le seul », jamais qu'un niveau « tient ».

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
