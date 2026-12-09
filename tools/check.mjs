// Comprobaciones previas a publicar: sintaxis, plantillas, JSON, rutas y arranque simulado.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import Handlebars from "handlebars";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
let errores = 0;
const fallo = (...m) => { errores++; console.error("✗", ...m); };
const walk = (dir, ext) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
  const p = path.join(dir, e.name);
  return e.isDirectory() ? walk(p, ext) : p.endsWith(ext) ? [p] : [];
});

// 1. Sintaxis JS
for (const f of walk(path.join(ROOT, "module"), ".mjs")) {
  try { execFileSync(process.execPath, ["--check", f], { stdio: "pipe" }); }
  catch (e) { fallo("sintaxis", f, e.stderr?.toString()); }
}

// 2. Plantillas Handlebars
for (const f of walk(path.join(ROOT, "templates"), ".hbs")) {
  try { Handlebars.precompile(fs.readFileSync(f, "utf8")); } catch (e) { fallo("plantilla", f, e.message); }
}

// 3. JSON y manifiesto
const sys = JSON.parse(fs.readFileSync(path.join(ROOT, "system.json"), "utf8"));
JSON.parse(fs.readFileSync(path.join(ROOT, "lang/es.json"), "utf8"));
for (const f of [...sys.esmodules, ...sys.styles, ...sys.languages.map(l => l.path)]) {
  if (!fs.existsSync(path.join(ROOT, f))) fallo("falta", f);
}
for (const p of sys.packs) if (!fs.existsSync(path.join(ROOT, p.path))) fallo("pack sin compilar", p.path);

// 4. Rutas de imágenes en compendios y código
const rutas = new Set();
const re = /systems\/dark-explorers\/([\w./-]+\.(?:svg|webp|png|jpg))/g;
for (const f of [...walk(path.join(ROOT, "packs-src"), ".json"), ...walk(path.join(ROOT, "module"), ".mjs")]) {
  for (const m of fs.readFileSync(f, "utf8").matchAll(re)) rutas.add(m[1]);
}
for (const r of rutas) if (!fs.existsSync(path.join(ROOT, r))) fallo("imagen inexistente", r);
for (const f of walk(path.join(ROOT, "templates"), ".hbs")) {
  for (const m of fs.readFileSync(f, "utf8").matchAll(/detvIcon '([\w-]+)'/g)) {
    if (!fs.existsSync(path.join(ROOT, "icons/ui", `${m[1]}.svg`))) fallo("icono UI inexistente", m[1], f);
  }
}

// 5. Arranque simulado (Hooks.init)
class Base { static DEFAULT_OPTIONS = {}; }
const F = class { constructor(o) { this.o = o; } };
globalThis.foundry = {
  applications: {
    api: { HandlebarsApplicationMixin: B => class extends B {}, DialogV2: {}, ApplicationV2: class extends Base {} },
    sheets: { ActorSheetV2: class extends Base {}, ItemSheetV2: class extends Base {} },
    handlebars: { loadTemplates() {}, renderTemplate() {} },
    apps: { DocumentSheetConfig: { unregisterSheet() {}, registerSheet() {} } }, ux: {}
  },
  abstract: { TypeDataModel: class { static defineSchema() { return {}; } } },
  data: { fields: Object.fromEntries(["HTMLField", "NumberField", "SchemaField", "StringField", "BooleanField", "ArrayField", "ObjectField"].map(n => [n, F])) },
  appv1: { sheets: {} }, utils: {}
};
globalThis.Actor = class {}; globalThis.Item = class {};
const hooks = {};
globalThis.Hooks = { once: (n, f) => (hooks[n] = f), on: () => {} };
globalThis.CONFIG = { Actor: { dataModels: {} }, Item: { dataModels: {} }, specialStatusEffects: {} };
globalThis.game = { release: { generation: 14 }, settings: { register() {}, registerMenu() {} }, keybindings: { register() {} } };
globalThis.Handlebars = { registerHelper() {} };
try {
  await import(path.join(ROOT, "module/detv.mjs"));
  hooks.init();
  const m = await import(path.join(ROOT, "module/data/models.mjs"));
  for (const k of Object.keys(m)) m[k].defineSchema();
  const { DETV, deducirEntes } = await import(path.join(ROOT, "module/config.mjs"));
  if (Object.keys(DETV.phasmo).length < 30) fallo("faltan entes", Object.keys(DETV.phasmo).length);
  for (const g of Object.values(DETV.phasmo)) {
    if (g.ev.length !== 3) fallo("ente sin 3 pruebas", g.key);
    for (const k of g.ev) if (!DETV.pruebas[k]) fallo("prueba desconocida", g.key, k);
  }
  // Cada combinación de 3 pruebas identifica al menos un ente
  const demo = deducirEntes({ emf5: 1, tci: 1, escritura: 1 });
  if (!demo.some(g => g.key === "espiritu")) fallo("deducción incorrecta");
  // Compatibilidad de visibilidad de mensajes (v14: applyMode; v13: applyRollMode)
  const { aplicarVisibilidad } = await import(path.join(ROOT, "module/compat.mjs"));
  let llamado = null;
  globalThis.ChatMessage = { applyMode: (d, m) => (llamado = ["v14", m]) };
  aplicarVisibilidad({}, "gmroll");
  if (llamado?.[1] !== "gm") fallo("visibilidad v14", llamado);
  globalThis.ChatMessage = { applyRollMode: (d, m) => (llamado = ["v13", m]) };
  game.settings.get = () => "publicroll";
  aplicarVisibilidad({}, "blind");
  if (llamado?.[1] !== "blindroll") fallo("visibilidad v13", llamado);
  aplicarVisibilidad({});
  if (llamado?.[1] !== "publicroll") fallo("visibilidad v13 por defecto", llamado);
} catch (e) { fallo("arranque", e.stack); }

if (errores) { console.error(`\n${errores} error(es).`); process.exit(1); }
console.log("✓ Todo correcto");
