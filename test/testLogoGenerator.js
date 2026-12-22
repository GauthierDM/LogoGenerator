// @ts-check
// Tests sans dépendance : node test/testLogoGenerator.js
import assert from "node:assert/strict";
import { BADGE_NAMES, LOGO_COLORS, MARK_NAMES, MASCOT_NAMES, STYLE_NAMES, SYMBOL_NAMES, generateLogo, monogram, toDataUri } from "../src/index.js";
import { shortWord } from "../src/text.js";
import { hexToHsl } from "../src/color.js";

/** Contrôle de forme du SVG : balises équilibrées, aucun nombre invalide, id référencés tous définis. */
function assertWellFormed(/** @type {string} */ svg) {
  assert.ok(svg.startsWith("<svg ") && svg.endsWith("</svg>"), "racine svg");
  assert.ok(!/NaN|undefined|Infinity/.test(svg), "aucune valeur invalide");
  const open = (svg.match(/<[a-zA-Z]+(?:\s[^>]*)?(?<!\/)>/g) ?? []).length;
  const close = (svg.match(/<\/[a-zA-Z]+>/g) ?? []).length;
  assert.equal(open, close, "balises ouvertes = fermées");
  const defined = new Set([...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]));
  for (const [, ref] of svg.matchAll(/url\(#([^)]+)\)/g)) assert.ok(defined.has(ref), `id défini : ${ref}`);
}

// 1. Déterminisme : même graine, même logo ; graines différentes, logos différents.
assert.equal(generateLogo({ seed: "nova", name: "Nova" }).svg, generateLogo({ seed: "nova", name: "Nova" }).svg);
const variety = new Set(Array.from({ length: 60 }, (_, i) => generateLogo({ seed: `team-${i}`, name: `Team ${i}` }).svg));
assert.equal(variety.size, 60, "60 graines → 60 logos distincts");

// 2. Toutes les combinaisons style × silhouette × emblème produisent un SVG valide.
for (const style of STYLE_NAMES)
  for (const badge of BADGE_NAMES)
    for (const emblem of [...SYMBOL_NAMES, ...MASCOT_NAMES]) assertWellFormed(generateLogo({ seed: "x", name: "Ab Cd", style: /** @type {any} */ (style), badge, emblem }).svg);
for (const mark of MARK_NAMES)
  for (const seed of ["a", "b", "c"]) assertWellFormed(generateLogo({ seed, name: "Rift", style: "mark", mark }).svg);
// Variantes internes des styles (tirées par la graine), noms courts, longs ou vides
for (const style of STYLE_NAMES)
  for (const name of ["", "A", "Io", "Kairox Zeta", "Supernovaa Extraordinary Gaming"])
    for (let i = 0; i < 6; i++) assertWellFormed(generateLogo({ seed: i, name, style: /** @type {any} */ (style) }).svg);
assert.ok(STYLE_NAMES.length >= 18, "au moins 18 styles");

// 3. Tous les styles sortent au hasard.
const rolled = new Set(Array.from({ length: 200 }, (_, i) => generateLogo({ seed: i }).style));
assert.deepEqual([...rolled].sort(), [...STYLE_NAMES].sort(), "chaque style apparaît");

// 4. Couleur imposée : la couleur principale garde la teinte de l'équipe ; aplats seulement.
const red = generateLogo({ seed: "r", colors: { primary: "#d01010" } });
assert.ok(Math.abs(hexToHsl(red.palette.main).h - 0) < 4, "couleur principale rouge");
for (let i = 0; i < 40; i++) assert.ok(!/Gradient|<filter/.test(generateLogo({ seed: i, name: `Org ${i}` }).svg), "aucun dégradé ni filtre");
assert.ok(Object.keys(LOGO_COLORS).length >= 8, "nuancier");

// 5. Indices du nom : emblème et couleur.
assert.equal(generateLogo({ name: "Iron Wolves", style: "mascot" }).emblem, "wolf");
assert.equal(generateLogo({ name: "Les Renards", style: "emblemword" }).emblem, "fox");
assert.ok(hexToHsl(generateLogo({ name: "Blue Comets" }).palette.main).h > 200, "Blue → couleur bleue");
assert.equal(generateLogo({ name: "Golden Wings", style: "emblemword" }).emblem, "wings");
assert.equal(generateLogo({ name: "Golden Wings", style: "monogram" }).style, "monogram", "style imposé respecté");
assert.equal(generateLogo({ name: "Storm", style: "mascot", emblem: "bolt" }).style, "emblem", "symbole → style emblème");
const shown = Array.from({ length: 100 }, (_, i) => generateLogo({ seed: i, name: "Iron Wolves" }).style).filter((s) => ["emblemword", "mascot", "emblem"].includes(s));
assert.ok(shown.length > 30 && shown.length < 70, "un nom évocateur montre souvent son emblème");

// 6. Lettres.
assert.equal(monogram("Karmine Corp", 2), "KC");
assert.equal(monogram("Team Nova Esports"), "N");
assert.equal(monogram("BIG"), "BIG");
assert.equal(monogram("Équipe Étoile"), "EE");
assert.equal(monogram("G2"), "G2");
assert.equal(generateLogo({ seed: "anon", style: "monogram" }).letters.length, 1, "lettre de secours sans nom");
assert.equal(shortWord("Team Rift Esports"), "RIFT");
assert.equal(shortWord("Team Liquidity"), "LIQU");
assert.equal(shortWord("Supernovaa Extraordinary"), "SE");
assert.equal(generateLogo({ name: "Rift", style: "wordmark" }).letters, "RIFT");
assert.equal(generateLogo({ name: "Rift", style: "stacked" }).letters, "RIFT");

// 7. Échappement : un nom piégé ne casse pas le SVG.
const tricky = generateLogo({ name: `A&B <script>"x"</script>`, style: "monogram" });
assert.ok(!tricky.svg.includes("<script>"), "nom échappé");
assertWellFormed(tricky.svg);

// 8. Préfixe d'id et data URI.
const prefixed = generateLogo({ seed: 1, name: "Kairox", style: "outline", idPrefix: "zz" }).svg;
assert.ok(/ id="zz-/.test(prefixed) && !/ id="(?!zz-)/.test(prefixed), "tous les id préfixés");
assert.ok(toDataUri("<svg/>").startsWith("data:image/svg+xml;charset=utf-8,%3Csvg"));

// 9. Options inconnues refusées.
assert.throws(() => generateLogo({ seed: 1, badge: "nope" }), /Silhouette inconnue/);
assert.throws(() => generateLogo({ seed: 1, style: /** @type {any} */ ("nope") }), /Style inconnu/);
assert.throws(() => generateLogo({ seed: 1, emblem: "nope" }), /Emblème inconnu/);
assert.throws(() => generateLogo({ seed: 1, mark: "nope" }), /Marque inconnue/);

console.log("testLogoGenerator OK");
