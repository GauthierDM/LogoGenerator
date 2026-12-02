# logo-generator

Générateur de logos d'équipe e-sport en SVG, en JavaScript pur (modules ES, aucune dépendance).
Conçu pour les équipes sans logo de [rl-manager](../rl-manager), réutilisable dans n'importe quel projet.

![Aperçu](docs/apercu.png)

Les logos reprennent les codes des vrais logos e-sport (écusson, bordure métallique, volume, lueur, contour lumineux)
sans copier aucune marque : toutes les formes sont dessinées dans `src/shapes/`.

## Principes

- **Même graine, même logo** : une équipe garde son logo d'une partie à l'autre, sans rien sauvegarder.
- **Le nom compte** : « Iron Wolves » porte une tête de loup, « Red Comets » est rouge, « Black Crown » a une couronne
  (mots anglais et français, liste dans `src/data/keywords.js`).
- **Couleur imposée possible** : la couleur officielle d'une équipe devient le corps du logo.
- **Lisible en petit** : contours sombres et emblèmes pleins, testés à 20 px (taille des tableaux du jeu).

## Styles

| Style | Description | Part |
| --- | --- | --- |
| `crest` | écusson, emblème en haut, bandeau avec le sigle | 30 % |
| `mascot` | tête de mascotte (loup, renard, taureau, hibou, serpent) | 25 % |
| `monogram` | une ou deux grosses lettres en relief | 25 % |
| `emblem` | symbole seul (éclair, étoile, couronne, flamme, ailes, griffes, viseur, épée, planète) | 20 % |

Silhouettes : `shield`, `heater`, `hexagon`, `roundel`, `diamond`, `octagon`, `pentagon`.
Motifs de fond : diagonale, bandes, rayons, chevron ou aucun.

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
logo.style;    // "crest"
logo.emblem;   // "star"

img.src = toDataUri(logo.svg);     // ou insérer logo.svg directement dans la page
```

Options : `style`, `badge`, `emblem` pour imposer un choix, `weights` pour changer les parts des styles,
`idPrefix` si plusieurs SVG sont insérés tels quels dans la même page (les `id` des dégradés doivent rester uniques),
`size` pour la largeur et la hauteur en px.

## Commandes

```bash
npm test               # ou : node test/testLogoGenerator.js
node demo.js           # écrit demo.html : 24 logos en 120, 44 et 20 px
node demo.js 48 crest  # 48 logos d'un seul style
```

## Structure

```
src/
  index.js            API publique
  logoGenerator.js    tirage des choix (style, silhouette, emblème, motif) et assemblage du SVG
  styles.js           un style = une composition des briques SVG
  svg.js              briques : dégradés, filtres, bordure, corps, lueur, emblème, lettres
  color.js            palette (corps, emblème, lueur, métal) à partir d'une couleur ou de la graine
  text.js             sigle à partir du nom, indices du nom, échappement XML
  random.js           rng déterministe (seededRng)
  shapes/badges.js    silhouettes
  shapes/emblems.js   symboles et mascottes
  data/keywords.js    mots du nom → emblème, couleur
test/testLogoGenerator.js
demo.js
```

Ajouter un emblème : le dessiner dans une boîte 100 × 100 dans `src/shapes/emblems.js` (`kind` : `symbol` ou `mascot`).
Ajouter un style : écrire la composition dans `src/styles.js` et lui donner une part dans `DEFAULT_STYLE_WEIGHTS`.
