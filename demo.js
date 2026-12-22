// @ts-check
// Planche d'aperçu : node demo.js [nombre] [style]  →  demo.html (à ouvrir dans le navigateur)
// Chaque logo est montré en grand, en moyen et à 20 px (taille des tableaux du jeu).
import { writeFileSync } from "node:fs";
import { generateLogo, toDataUri } from "./src/index.js";

const SAMPLE_NAMES = [
  "Nova Esports", "Iron Wolves", "Kairox", "Team Zenith", "Red Comets", "Polar Club", "Atlas Gaming", "Velocity",
  "Night Owls", "Crimson Foxes", "Storm Riders", "Blue Bulls", "Solaris", "Viper Squad", "Echo Fire", "Titan FC",
  "Luna Rising", "Apex Hunters", "Orbit 7", "Black Crown", "Sakura Blade", "Neon Tide", "Golden Wings", "Rift",
  "Kairox Zeta", "Vexa", "Team Nexus", "Haven", "Quartz", "Draxon", "Omen", "Ultra Prime",
];

const [count = "24", style] = process.argv.slice(2);
const names = Array.from({ length: Number(count) }, (_, i) => SAMPLE_NAMES[i % SAMPLE_NAMES.length] + (i >= SAMPLE_NAMES.length ? ` ${i}` : ""));

const cards = names.map((name) => {
  const logo = generateLogo({ name, style: /** @type {any} */ (style || undefined) });
  const src = toDataUri(logo.svg);
  return `<figure><img src="${src}" width="120" height="120" alt=""><div class="small"><img src="${src}" width="44" height="44" alt=""><img src="${src}" width="20" height="20" alt=""></div><figcaption>${name}<small>${logo.style} · ${logo.style === "mark" ? logo.mark : ["mascot", "emblem", "emblemword"].includes(logo.style) ? logo.emblem : logo.letters}</small></figcaption></figure>`;
});

const html = `<!doctype html><meta charset="utf-8"><title>logo-generator</title>
<style>
body{margin:0;padding:24px;background:#0d1117;color:#e6edf3;font:14px system-ui,sans-serif}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:16px}
figure{margin:0;padding:14px;background:#161b22;border:1px solid #30363d;border-radius:10px;display:grid;justify-items:center;gap:8px}
.small{display:flex;gap:10px;align-items:center}
figcaption{text-align:center;font-weight:600}small{display:block;color:#8b949e;font-weight:400;font-size:11px}
</style><main>${cards.join("")}</main>`;
writeFileSync(new URL("./demo.html", import.meta.url), html);
console.log(`demo.html : ${names.length} logos`);
