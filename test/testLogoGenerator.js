// @ts-check
// Tests sans dépendance : node test/testLogoGenerator.js
import assert from "node:assert/strict";
import { BADGE_NAMES, MASCOT_NAMES, STYLE_NAMES, SYMBOL_NAMES, generateLogo, monogram, toDataUri } from "../src/index.js";
import { hexToHsl } from "../src/color.js";

/** Contrôle de forme du SVG : balises équilibrées, aucun nombre invalide, id référencés tous définis. */
function assertWellFormed(/** @type {string} */ svg) {
  assert.ok(svg.startsWith("<svg ") && svg.endsWith("</svg>"), "racine svg");
  assert.ok(!/NaN|undefined|Infinity/.test(svg), "aucune valeur invalide");
  const open = (svg.match(/<(?!\/)[a-zA-Z]+[^>]*[^/]>/g) ?? []).length;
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

// 3. Tous les styles sortent au hasard.
const rolled = new Set(Array.from({ length: 200 }, (_, i) => generateLogo({ seed: i }).style));
assert.deepEqual([...rolled].sort(), [...STYLE_NAMES].sort(), "chaque style apparaît");

// 4. Couleur imposée : le corps garde la teinte de l'équipe.
const red = generateLogo({ seed: "r", colors: { primary: "#d01010" } });
assert.ok(Math.abs(hexToHsl(red.palette.body).h - 0) < 4, "corps rouge");

// 5. Indices du nom : emblème et couleur.
assert.equal(generateLogo({ name: "Iron Wolves", style: "mascot" }).emblem, "wolf");
assert.equal(generateLogo({ name: "Les Renards" , style: "crest" }).emblem, "fox");
assert.ok(hexToHsl(generateLogo({ name: "Blue Comets" }).palette.body).h > 200, "Blue → corps bleu");
assert.notEqual(generateLogo({ name: "Golden Wings" }).style, "monogram", "nom évocateur → emblème visible");
assert.equal(generateLogo({ name: "Golden Wings", style: "monogram" }).style, "monogram", "style imposé respecté");

// 6. Lettres.
assert.equal(monogram("Karmine Corp", 2), "KC");
assert.equal(monogram("Team Nova Esports"), "N");
assert.equal(monogram("BIG"), "BIG");
assert.equal(monogram("Équipe Étoile"), "EE");
assert.equal(monogram("G2"), "G2");
assert.equal(generateLogo({ seed: "anon", style: "monogram" }).letters.length, 1, "lettre de secours sans nom");

// 7. Échappement : un nom piégé ne casse pas le SVG.
const tricky = generateLogo({ name: `A&B <script>"x"</script>`, style: "monogram" });
assert.ok(!tricky.svg.includes("<script>"), "nom échappé");
assertWellFormed(tricky.svg);

// 8. Préfixe d'id et data URI.
assert.ok(generateLogo({ seed: 1, idPrefix: "zz" }).svg.includes('id="zz-body"'));
assert.ok(toDataUri("<svg/>").startsWith("data:image/svg+xml;charset=utf-8,%3Csvg"));

// 9. Options inconnues refusées.
assert.throws(() => generateLogo({ seed: 1, badge: "nope" }), /Silhouette inconnue/);
assert.throws(() => generateLogo({ seed: 1, style: /** @type {any} */ ("nope") }), /Style inconnu/);
assert.throws(() => generateLogo({ seed: 1, emblem: "nope" }), /Emblème inconnu/);

console.log("testLogoGenerator OK");
