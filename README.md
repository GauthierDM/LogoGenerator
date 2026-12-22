# logo-generator

Générateur de logos d'équipe e-sport en SVG, en JavaScript pur (modules ES, aucune dépendance).
Conçu pour les équipes sans logo de [rl-manager](../rl-manager), réutilisable dans n'importe quel projet.

![Aperçu](docs/apercu.png)

Les logos suivent la direction artistique des vrais logos d'orgs e-sport : **aplats d'une ou deux couleurs,
formes géométriques franches, lettres taillées et penchées, découpes en négatif**. Aucun dégradé, aucune lueur,
aucun biseau. Aucune marque n'est copiée : toutes les formes sont dessinées dans `src/shapes/`.

## Principes

- **Même graine, même logo** : une équipe garde son logo d'une partie à l'autre, sans rien sauvegarder.
- **Le nom compte** : « Iron Wolves » montre souvent une tête de loup, « Red Comets » est rouge, « Black Crown » a une couronne
  (mots anglais et français, liste dans `src/data/keywords.js`).
- **Couleur imposée possible** : la couleur officielle d'une équipe devient la couleur principale.
- **Nuancier de l'e-sport** : blanc, jaune, citron, rouge, orange, cyan, bleu, vert, rose, or, violet (`LOGO_COLORS`).
  Un logo sur trois environ est monochrome.
- **Lisible en petit** : traits épais et silhouettes pleines, testés à 20 px (taille des tableaux du jeu).

## Styles

20 styles, regroupés en trois familles (parts par défaut dans `DEFAULT_STYLE_WEIGHTS`).

**Sigle (1 ou 2 lettres)**

| Style | Description |
| --- | --- |
| `monogram` | une grosse lettre, ou deux lettres dont la seconde en accent et décalée |
| `framed` | le sigle dans un cadre ouvert (blason, hexagone, losange, rond…) |
| `outline` | lettres évidées, contour seul, parfois un filet d'accent au cœur |
| `split` | lettres tranchées en diagonale, deux couleurs |
| `shadow` | lettre doublée d'une ombre décalée en accent |
| `speed` | traits de vitesse qui partent de la lettre |
| `slash` | deux lettres séparées par une barre oblique (« K/C ») |
| `ring` | sigle qui déborde d'un anneau ouvert |
| `bracket` | sigle entre des crochets d'angle |

**Logotype (nom court)**

| Style | Description |
| --- | --- |
| `wordmark` | nom en capitales penchées, souligné, parfois tranché |
| `stacked` | nom + petit mot espacé dessous (ESPORTS, GAMING, CLUB…) entre deux barres |
| `boxed` | première lettre évidée dans un bloc, suite du nom à côté |
| `banner` | nom évidé dans une bannière penchée |
| `lockup` | marque à gauche, nom à droite |
| `crowned` | marque au-dessus, nom dessous |
| `emblemword` | emblème au-dessus, nom dessous |

**Symbole**

| Style | Description |
| --- | --- |
| `mark` | marque abstraite (`vwing`, `chevrons`, `blades`, `crescent`, `spear`, `shards`, `spark`), parfois encadrée |
| `mascot` | tête de mascotte en aplat (loup, renard, taureau, hibou, serpent) |
| `emblem` | symbole seul (éclair, étoile, couronne, flamme, ailes, griffes, viseur, épée, planète) |

Silhouettes des cadres : `shield`, `heater`, `hexagon`, `roundel`, `diamond`, `octagon`, `pentagon`.

## Installation

Copier le dossier `src/` dans le projet (ou ajouter ce dépôt en sous-module git), puis importer `src/index.js`.

## Utilisation

```js
import { generateLogo, toDataUri } from "./logo-generator/src/index.js";

const logo = generateLogo({
  seed: "nova-eu",                 // graine stable (par défaut : le nom)
  name: "Nova Esports",            // lettres du logo et indices (couleur, emblème)
  colors: { primary: "#1e5bd8" },  // facultatif : couleur de l'équipe
});

logo.svg;      // "<svg …>…</svg>"
logo.style;    // "stacked"
logo.emblem;   // "star"
logo.palette;  // { main, accent, ink }

img.src = toDataUri(logo.svg);     // ou insérer logo.svg directement dans la page
```

Options : `style`, `badge`, `emblem`, `mark` pour imposer un choix, `weights` pour changer les parts des styles,
`idPrefix` si plusieurs SVG sont insérés tels quels dans la même page (les `id` des masques de découpe doivent rester uniques),
`size` pour la largeur et la hauteur en px.

## Commandes

```bash
npm test               # ou : node test/testLogoGenerator.js
node demo.js           # écrit demo.html : 24 logos en 120, 44 et 20 px
node demo.js 48 slash  # 48 logos d'un seul style
```

## Structure

```
src/
  index.js            API publique
  logoGenerator.js    tirage des choix (style, silhouette, emblème, marque) et assemblage du SVG
  styles.js           catalogue des styles et leurs parts
  styles/shared.js    briques communes (lettres posées, cadre, emblème, marque, masques)
  styles/letterStyles.js, wordStyles.js, symbolStyles.js   les trois familles de styles
  svg.js              briques : masques de découpe, aplats, traits, mise en page des lettres
  color.js            nuancier et palette (principale, accent, encre)
  text.js             sigle et mot court à partir du nom, indices du nom, échappement XML
  random.js           rng déterministe (seededRng)
  shapes/badges.js    silhouettes
  shapes/emblems.js   symboles et mascottes
  shapes/marks.js     marques abstraites (générées à partir de la graine)
  shapes/glyphs.js    police anguleuse A-Z 0-9 dessinée en traits sur une grille 6 × 8
  data/keywords.js    mots du nom → emblème, couleur
test/testLogoGenerator.js
demo.js
```

Ajouter un emblème : le dessiner dans une boîte 100 × 100 dans `src/shapes/emblems.js` (`kind` : `symbol` ou `mascot`).
Ajouter un style : écrire la composition dans la famille qui convient sous `src/styles/` et lui donner une part dans `DEFAULT_STYLE_WEIGHTS`.
Ajouter une marque : écrire un générateur `(rng) => { main, accent?, cut? }` (boîte 100 × 100) dans `src/shapes/marks.js`.
