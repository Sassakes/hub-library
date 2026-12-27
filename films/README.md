# Les films des leçons

Chaque leçon s'ouvre sur un film de douze à quatorze secondes : un seul mécanisme, joué dans les modules GexDash. Certains
chapitres ont le leur. Le film n'est pas une capture : tout est dessiné ici, en vectoriel, puis filmé par une caméra. On
peut donc s'approcher d'un chiffre sans qu'il se brouille, et corriger un film sans rien refaire d'autre.

| Fichier | Rôle |
|---|---|
| `studio.py` | la caméra, les panneaux dans l'espace, le reflet, le flou de mouvement, le halo, l'encodage |
| `kit.py` | les modules : chart, footprint, carnet, profil GEX, delta, étiquettes |
| `scenes/<nom>.py` | un film : `dur`, `steps` (le début de ses quatre étapes), `poster`, et ce qui se passe |
| `sheet.py` | une planche d'images fixes, pour relire avant de rendre |
| `render.py` | le rendu : AV1 et H.264, plus l'image d'attente en WebP, puis `small.py` |
| `small.py` | ce que montrent l'accueil (800 × 450) et l'image de partage (JPEG), depuis un film déjà rendu |

```bash
apt install fonts-inter ffmpeg && pip install skia-python uharfbuzz opencv-python-headless numpy
cd films
OUT=/tmp/planche.png python3 sheet.py carnet 1 4 8 11   # relire
python3 render.py carnet                                 # rendre : ~3 min par format sur deux cœurs
```

Deux cadrages par film : `w` (1600 × 900) et `t` (1080 × 1350, téléphone). Le film de l'accueil a les siens, posés à côté du
titre : `h` (1440 × 1080) et `m` (1080 × 1080), rendus par `python3 render.py accueil --fmt h m`. Il n'appartient à aucune
leçon (`OPENING` dans `lib/films.js`). Rien n'est écrit dans l'image dans une langue ou une autre : les phrases sont à
côté, dans `lib/films.js`, en quatre langues.

## Ajouter ou corriger un film

1. Écrire `scenes/<nom>.py`, le relire avec `sheet.py`, le rendre.
2. Dans `lib/films.js` : ses étapes (les mêmes instants que `steps`), son titre, une phrase par étape, et la leçon qu'il ouvre
   (`LESSON_FILM`). Un film de chapitre s'appelle depuis le module : `<div data-film="nom"></div>`. Deux modules côte à côte
   qui s'empilent sur un téléphone : l'ajouter à `STACKED`.
3. `npm test` : il compare les instants et vérifie que les neuf fichiers existent.

## Les films tournés dans l'app

Les parcours « Le desk order flow » et « Setups order flow » ne dessinent rien : c'est GexDash, la vraie app, filmée sur
cinq séances écrites pour les leçons. Ses étiquettes (« Vendeurs absorbés », « IMB », les icebergs) sont celles que l'app a posées elle-même.

- Fichiers : `public/films/desk/<nom>-<w|t>-<fr|en>.mp4` et `.webp`, l'aperçu `<nom>-s-…`, l'image de partage
  `<nom>-og-….jpg`. L'interface est en français pour les lecteurs français, en anglais pour les trois autres langues.
- Leurs phrases sont dans `lib/desk-films.js` et `lib/setup-films.js`. Un chiffre en tête (« 2 · Footprint ») renvoie au repère numéroté dans
  l'image : `npm test` vérifie qu'il est le même dans les quatre langues.
- H.264 seulement, que tous les navigateurs savent lire.
- Les signes de l'atlas (`public/desk/atlas`, 640 × 400) sont découpés dans les mêmes prises.
- Le plateau de tournage n'est pas ici : il fait tourner le code de l'app, qui est privé.

## Règles

- Une idée par film. S'il en faut deux, ce sont deux films.
- Le dessin dit vrai : un delta affiché est la somme de ses cellules, un gap est un vrai gap entre deux mèches.
- Rien n'y promet qu'un niveau « tient » : quand le prix réagit, la phrase dit pourquoi, pas que ce sera toujours le cas.
- Le film tourne en boucle : la dernière image rejoint la première.
