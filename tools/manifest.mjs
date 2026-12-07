// Ajusta system.json para la release: versión y URLs de manifiesto y descarga.
import fs from "node:fs";
const { VERSION, REPO = "elfonochasis/foundryvtt_darkexplorers" } = process.env;
if (!VERSION) throw new Error("Falta la variable VERSION");
const sys = JSON.parse(fs.readFileSync("system.json", "utf8"));
const base = `https://github.com/${REPO}`;
Object.assign(sys, {
  version: VERSION,
  url: base,
  manifest: `${base}/releases/latest/download/system.json`,
  download: `${base}/releases/download/v${VERSION}/dark-explorers.zip`,
  bugs: `${base}/issues`,
  changelog: `${base}/releases/tag/v${VERSION}`
});
fs.writeFileSync("system.json", JSON.stringify(sys, null, 2) + "\n");
console.log(`system.json → v${VERSION}`);
