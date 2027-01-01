// Captures d'écran de référence du site (styles Google et Apple, 390 px et 1366 px, clair et sombre)
// puis comparaison pixel à pixel avec les captures précédentes (dossier avant/).
import { chromium } from "playwright";
import fs from "node:fs";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
const VUES = ["accueil", "lieux", "lieu-masjid-al-haram", "lieu-badr", "parcours", "parcours-ziyara", "guide", "guide-prieres", "guide-chrono", "umra", "hajj", "anecdotes", "reglages"];
const TAILLES = [["mobile", 390, 844], ["bureau", 1366, 860]];
fs.mkdirSync("apres", { recursive: true });
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ["--use-gl=angle", "--use-angle=swiftshader"] });
const lignes = [], erreurs = [];
for (const style of ["md", "ios"]) for (const [taille, w, h] of TAILLES) for (const theme of ["light", "dark"]) {
  const nom = style + "-" + taille;
  const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: theme, serviceWorkers: "block", reducedMotion: "reduce" });
  const pg = await ctx.newPage();
  pg.on("pageerror", e => erreurs.push(`${nom}/${theme} : ${e.message}`));
  await pg.addInitScript(y => localStorage.setItem("mm-style", JSON.stringify(y)), style);
  await pg.addInitScript(() => { let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; }); // hasard reproductible
  await pg.clock.setFixedTime(new Date("2027-01-01T09:00:00Z")); // date figée pour des captures comparables
  for (const v of VUES) {
    await pg.goto(`http://localhost:8080/index.html#${v}`); await pg.waitForTimeout(1800);
    const f = `${v}-${nom}-${theme}.png`;
    await pg.screenshot({ path: "apres/" + f });
    if (fs.existsSync("avant/" + f)) {
      const A = PNG.sync.read(fs.readFileSync("avant/" + f)), B = PNG.sync.read(fs.readFileSync("apres/" + f));
      if (A.width !== B.width || A.height !== B.height) { lignes.push(`| ${f} | taille changée |`); continue; }
      const D = new PNG({ width: A.width, height: A.height });
      const n = pixelmatch(A.data, B.data, D.data, A.width, A.height, { threshold: 0.15 });
      const pc = (100 * n / (A.width * A.height)).toFixed(2);
      if (n) { fs.writeFileSync("apres/diff-" + f, PNG.sync.write(D)); lignes.push(`| ${f} | ${pc} % |`); }
    } else lignes.push(`| ${f} | nouvelle |`);
  }
  await ctx.close();
}
await b.close();
const r = `## Captures du site\n\n${lignes.length ? "| Capture | Pixels changés |\n|---|---|\n" + lignes.join("\n") : "Aucun changement visuel."}\n\n${erreurs.length ? "### Erreurs JavaScript\n" + erreurs.map(e => "- " + e).join("\n") : "Aucune erreur JavaScript."}\n`;
fs.writeFileSync("apres/RESUME.md", r); console.log(r);
