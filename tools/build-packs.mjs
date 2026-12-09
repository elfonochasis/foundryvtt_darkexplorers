import { compilePack } from "@foundryvtt/foundryvtt-cli";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { ARQUETIPOS, GADGETS, CARACTERISTICAS, PRUEBAS } from "./content/content-items.mjs";
import { INVESTIGADORES, BESTIARIO, PNJS, CANALES } from "./content/content-actors.mjs";
import { REGLAS, AVENTURA } from "./content/content-journals.mjs";
import { GUIA } from "./content/content-guia.mjs";
import { PHASMO, PRUEBAS_EXTRA, GADGETS_EXTRA, EVENTOS, modosDePruebas, BESTIARIO_PHASMO } from "./content/content-phasmo.mjs";

const PI = n => `systems/dark-explorers/icons/items/${n}.svg`;
const pp = (...a) => a.map(t => `<p>${t}</p>`).join("");
for (const e of PRUEBAS_EXTRA) PRUEBAS.push({ name: e.name, img: PI(e.icon), system: { clave: e.clave, tipo: e.tipo, tabla: e.tabla, gadgets: e.gadgets, ejemplos: e.ejemplos, manifestacion: "", obtenida: "", modo: "phasmo", descripcion: pp(...e.desc) } });
for (const g of GADGETS_EXTRA) GADGETS.push({ name: g.name, img: PI(`gadget-${g.icon}`), system: {
  categoria: g.cat, tipo: g.tipo, atributo: g.at, detecta: g.detecta ?? "", descripcion: pp(g.desc), fuenteLuz: !!g.fuenteLuz, enMano: false, encendido: false,
  estado: "ok", interfiere: "", usos: { value: g.usos ?? 0, max: g.usos ?? 0 }, sinTirada: !!g.sinTirada, curaEM: g.curaEM ?? "", efecto: g.efecto ?? "" } });
for (const g of GADGETS) g.system.usos ??= { value: 0, max: 0 };

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const SRC = path.join(ROOT, "packs-src");
const OUT = path.join(ROOT, "packs");
const ICON = n => `systems/dark-explorers/icons/items/${n}.svg`;
const UI = n => `systems/dark-explorers/icons/ui/${n}.svg`;
const CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const id = seed => {
  const h = crypto.createHash("sha256").update("detv:" + seed).digest();
  let s = ""; for (let i = 0; i < 16; i++) s += CHARS[h[i] % 62]; return s;
};
const stats = { systemId: "dark-explorers", systemVersion: "1.0.0", coreVersion: "13.351" };
const base = (extra) => ({ folder: null, sort: 0, ownership: { default: 0 }, flags: {}, _stats: stats, ...extra });

const packs = {};
const add = (pack, doc) => (packs[pack] ??= []).push(doc);

/* ----------------------------- Items ----------------------------- */
const itemDoc = (pack, data, i, parent = null) => {
  const _id = id(`${pack}:${parent ?? ""}:${data.name}`);
  const doc = base({ _id, name: data.name, type: data.type, img: data.img, system: structuredClone(data.system), effects: [], sort: (i + 1) * 100 });
  doc._key = parent ? `!actors.items!${parent}.${_id}` : `!items!${_id}`;
  if (parent) delete doc.folder;
  return doc;
};

const ITEMS = {
  arquetipos: ARQUETIPOS.map(a => ({ ...a, type: "arquetipo" })),
  gadgets: GADGETS.map(g => ({ ...g, type: "gadget" })),
  caracteristicas: CARACTERISTICAS.map(c => ({ ...c, type: "caracteristica" })),
  pruebas: PRUEBAS.map(p => ({ ...p, type: "prueba" }))
};
for (const [pack, list] of Object.entries(ITEMS)) list.forEach((d, i) => add(pack, itemDoc(pack, d, i)));
const findItem = (pack, name) => {
  const d = ITEMS[pack].find(x => x.name === name);
  if (!d) throw new Error(`No existe ${pack}:${name}`);
  return d;
};

/* ----------------------------- Actores ----------------------------- */
const token = (name, img, extra) => ({
  name, actorLink: true, texture: { src: img }, width: 1, height: 1, ...extra
});
const actorDoc = (pack, data, i) => {
  const _id = id(`${pack}:${data.name}`);
  const items = (data.items ?? []).map((it, j) => itemDoc(pack, it, j, _id));
  return base({
    _id, _key: `!actors!${_id}`, name: data.name, type: data.type, img: data.img, system: data.system,
    items, effects: [], sort: (i + 1) * 100, prototypeToken: data.token ?? token(data.name, data.img, {}),
    ownership: { default: data.ownershipDefault ?? 0 }
  });
};

INVESTIGADORES.forEach((v, i) => {
  const arq = ARQUETIPOS.find(a => a.key === v.arq);
  add("investigadores", actorDoc("investigadores", {
    name: v.name, type: "investigador", img: v.img,
    system: {
      atributos: v.at, pv: { value: 6 + v.at.cue, max: 6 + v.at.cue }, em: { value: 6 + v.at.con, max: 6 + v.at.con }, bonus: { pv: 0, em: 0 },
      apariencia: "", motivacion: v.motivacion, edad: v.edad, ocupacion: v.ocupacion, biografia: `<p>${v.bio}</p>`, notas: "", estado: { muerto: false, panico: false }
    },
    items: [{ ...arq, type: "arquetipo" }, ...v.gadgets.map(n => ({ ...findItem("gadgets", n), type: "gadget" }))],
    token: token(v.name, v.img, { disposition: 1, displayBars: 20, bar1: { attribute: "pv" }, bar2: { attribute: "em" }, sight: { enabled: true } })
  }, i));
});

const pruebaPorClave = k => PRUEBAS.find(x => x.system.clave === k);
BESTIARIO.forEach((f, i) => {
  const tipo = PHASMO.find(g => g.key === BESTIARIO_PHASMO[f.name]);
  const base = Object.keys(f.pr).map(n => findItem("pruebas", n).system.clave);
  const modos = modosDePruebas(base, tipo?.ev ?? []);
  const items = [
    ...f.car.map(n => {
      const c = structuredClone(findItem("caracteristicas", n));
      if (f.efectos?.[n]) c.system.efecto = f.efectos[n];
      return { ...c, type: "caracteristica" };
    }),
    ...Object.entries(modos).map(([k, modo]) => {
      const p = structuredClone(pruebaPorClave(k));
      const man = Object.entries(f.pr).find(([n]) => findItem("pruebas", n).system.clave === k)?.[1];
      p.system.manifestacion = man ?? `Modo Phasmophobia: se comporta como ${tipo?.name}.`;
      p.system.modo = modo;
      return { ...p, type: "prueba" };
    })
  ];
  add("bestiario", actorDoc("bestiario", {
    name: f.name, type: "fantasma", img: f.img,
    system: {
      fase: "aturdimiento", actividad: { value: f.actividad ?? 1, max: 5 }, zona: f.zona, emplazamiento: f.emplazamiento, alias: f.alias,
      tipoPhasmo: tipo?.key ?? "", fortaleza: "", debilidad: "", comportamiento: tipo ? `En modo Phasmophobia se comporta como ${tipo.name}: ${tipo.comportamiento}` : "",
      velocidad: tipo?.velocidad ?? "", umbralCaza: tipo?.umbral ?? 50,
      fraude: !!f.fraude, fraudeDescubierto: false, subsFraude: 150, trasfondo: f.trasfondo, debilidades: f.debilidades, notas: f.notas ?? ""
    },
    items,
    token: token(f.name, f.img, { disposition: -1, displayBars: 0, displayName: 20, bar1: { attribute: "actividad" } })
  }, i));
});

const EVL = { emf5: "Lectura EMF 5", tci: "Spirit box (TCI)", marcas: "Huellas UV", orbes: "Orbes", escritura: "Escritura", temperatura: "Bajo cero", dots: "D.O.T.S." };
PHASMO.forEach((g, i) => {
  const items = [
    ...(g.car ?? []).map(n => ({ ...structuredClone(findItem("caracteristicas", n)), type: "caracteristica" })),
    ...Object.entries(modosDePruebas(g.evBase, g.ev)).map(([k, modo]) => {
      const p = structuredClone(pruebaPorClave(k));
      p.system.modo = modo;
      if (g.forzada === k) p.system.manifestacion = "Prueba garantizada: este ente siempre la deja.";
      return { ...p, type: "prueba" };
    }),
    ...(g.falsas ?? []).map(k => {
      const p = structuredClone(pruebaPorClave(k));
      p.name += " (falsa)"; p.system.modo = "phasmo"; p.system.manifestacion = "Prueba falsa: aparece siempre, pero no forma parte de sus tres pruebas.";
      return { ...p, type: "prueba" };
    })
  ];
  const img = PI(`phasmo-${g.key}`);
  const nombre = g.name === g.en ? g.name : `${g.name} (${g.en})`;
  add("entes", actorDoc("entes", {
    name: nombre, type: "fantasma", img,
    system: {
      fase: "aturdimiento", actividad: { value: 1, max: 5 }, zona: "", emplazamiento: "", alias: g.en,
      tipoPhasmo: g.key, fortaleza: g.fortaleza, debilidad: g.debilidad, comportamiento: g.comportamiento, velocidad: g.velocidad, umbralCaza: g.umbral,
      fraude: false, fraudeDescubierto: false, subsFraude: 150,
      trasfondo: pp(`Tipo de ente inspirado en <i>Phasmophobia</i> (Kinetic Games). Pruebas: <b>${g.ev.map(k => EVL[k]).join(", ")}</b>${g.forzada ? ` (siempre deja: ${EVL[g.forzada]})` : ""}${g.falsas ? `; además muestra siempre ${g.falsas.map(k => EVL[k]).join(", ")} como prueba falsa` : ""}.`,
        `Con las reglas del manual deja: <b>${g.evBase.map(k => PRUEBAS.find(x => x.system.clave === k)?.name).join(", ")}</b>.`,
        "Elige su zona de influencia, dale una historia y colócalo en tu caso."),
      debilidades: pp(g.debilidad), notas: pp(`<b>Umbral de caza:</b> ${g.umbral} % de EM media del grupo.`, `<b>Velocidad:</b> ${g.velocidad}.`, `<b>Pistas:</b> ${g.comportamiento}`)
    },
    items,
    token: token(nombre, img, { disposition: -1, displayBars: 0, displayName: 20, bar1: { attribute: "actividad" } })
  }, i));
});

PNJS.forEach((n, i) => {
  const img = ICON("tipo-pnj-testigo");
  add("pnj", actorDoc("pnj", {
    name: n.name, type: "pnj", img,
    system: { atributos: n.at, pv: { value: 6, max: 6 }, rol: n.rol, actitud: n.actitud, sabe: n.sabe, descripcion: `<p>${n.desc}</p>`, notas: n.notas ? `<p>${n.notas}</p>` : "" },
    token: token(n.name, img, { actorLink: false, disposition: 0, bar1: { attribute: "pv" } })
  }, i));
});

CANALES.forEach((c, i) => {
  const img = ICON("tipo-canal");
  add("canales", actorDoc("canales", {
    name: c.name, type: "canal", img, ownershipDefault: 3,
    system: {
      suscriptores: 50, motivacion: c.motivacion, lema: c.lema,
      metas: [{ subs: 350, texto: "Colaboración con otro canal ya establecido", alcanzada: false }, { subs: 700, texto: "Nos llaman de un conocido programa de misterio", alcanzada: false }],
      episodios: [], diario: {}, notasCaso: "", casoActual: ""
    }
  }, i));
});

/* ----------------------------- Diarios ----------------------------- */
const journal = (pack, j, i) => {
  const _id = id(`${pack}:${j.name}`);
  const pages = j.pages.map((p, k) => {
    const pid = id(`${pack}:${j.name}:${p.name}`);
    return {
      _id: pid, _key: `!journal.pages!${_id}.${pid}`, name: p.name, type: "text", title: { show: true, level: 1 },
      text: { content: p.content.trim(), format: 1 }, sort: (k + 1) * 100, ownership: { default: -1 }, flags: {}, _stats: stats
    };
  });
  return base({ _id, _key: `!journal!${_id}`, name: j.name, pages, sort: (i + 1) * 100 });
};
{
  const fila = g => `<tr><td><b>${g.name}</b>${g.name !== g.en ? ` <small>(${g.en})</small>` : ""}</td>${["emf5", "tci", "marcas", "orbes", "escritura", "temperatura", "dots"].map(k => `<td style="text-align:center">${g.ev.includes(k) ? (g.forzada === k ? "★" : "●") : (g.falsas?.includes(k) ? "○" : "")}</td>`).join("")}<td style="text-align:center">${g.umbral}%</td></tr>`;
  const tablaEntes = `<table><thead><tr><th>Ente</th><th>EMF 5</th><th>Spirit box</th><th>UV</th><th>Orbes</th><th>Escritura</th><th>Bajo cero</th><th>D.O.T.S.</th><th>Caza</th></tr></thead><tbody>${PHASMO.slice().sort((a, b) => a.name.localeCompare(b.name)).map(fila).join("")}</tbody></table>`;
  const fichas = PHASMO.slice().sort((a, b) => a.name.localeCompare(b.name)).map(g => `<h3>${g.name}${g.name !== g.en ? ` (${g.en})` : ""}</h3><p><b>Fortaleza:</b> ${g.fortaleza}<br><b>Debilidad:</b> ${g.debilidad}<br><b>Pistas:</b> ${g.comportamiento}<br><b>Velocidad:</b> ${g.velocidad} · <b>Umbral de caza:</b> ${g.umbral} %</p>`).join("");
  const pagina = { name: "Entes estilo Phasmophobia", content: `
<p>Variante opcional que trae a DETV los entes de <i>Phasmophobia</i> (Kinetic Games), el juego que inspiró el manual. Se activa en <i>Reglas opcionales y extras → Modo Phasmophobia</i>. Cada ente deja <b>tres pruebas</b>: el grupo debe reunirlas y <b>identificar</b> al ente antes de publicar.</p>
<h2>Cómo se juega</h2>
<ul><li>Añade dos pruebas extra a tu caso: <b>Lectura EMF 5</b> (circunstancial) y <b>Silueta D.O.T.S.</b> (concluyente). Las otras cinco ya existen en DETV: transcomunicación (spirit box), marcas y huellas (UV), orbes, escritura automática y descenso de temperaturas.</li>
<li>Importa un ente del compendio <b>DETV · Entes</b> o usa <i>Aplicar plantilla</i> en la ficha de cualquier fantasma.</li>
<li><b>Umbral de caza:</b> el ente solo puede iniciar una caza cuando la EM media del grupo (en %) está por debajo de su umbral. La ficha del fantasma lo calcula en tiempo real.</li>
<li>En el <b>diario del canal</b>, los jugadores rodean o tachan pruebas y el sistema muestra los entes compatibles. Pueden marcar una <b>hipótesis</b>: si aciertan al publicar el episodio ganan suscriptores extra (100 por defecto).</li>
<li>★ = prueba garantizada (siempre aparece). ○ = prueba falsa (el Mímico siempre muestra orbes).</li></ul>
<h2>Tabla de pruebas</h2>${tablaEntes}<h2>Fichas</h2>${fichas}` };
  const idx = REGLAS.pages.findIndex(p => p.name === "Gadgets");
  REGLAS.pages.splice(idx, 0, pagina);
}
add("reglas", journal("reglas", REGLAS, 0));
add("reglas", journal("reglas", GUIA, 1));
add("aventuras", journal("aventuras", AVENTURA, 0));

/* ----------------------------- Tablas ----------------------------- */
const tabla = (name, formula, filas, img = ICON("tabla"), description = "") => {
  const _id = id(`tablas:${name}`);
  const results = filas.map((f, k) => {
    const rid = id(`tablas:${name}:${k}`);
    const [lo, hi] = f.r;
    return { _id: rid, _key: `!tables.results!${_id}.${rid}`, type: "text", name: f.name, description: f.desc ?? "", text: f.desc ? `${f.name}: ${f.desc}` : f.name, img: f.img ?? img, weight: 1, range: [lo, hi], drawn: false, flags: {}, _stats: stats };
  });
  return base({ _id, _key: `!tables!${_id}`, name, img, description, formula, replacement: true, displayRoll: true, results });
};
const seq = list => list.map((name, i) => ({ r: [i + 1, i + 1], name }));
const T = [
  tabla("Atributos (1d6)", "1d6", [
    { r: [1, 1], name: "CUE +2 · PER +0 · CON +1" }, { r: [2, 2], name: "CUE +2 · PER +1 · CON +0" }, { r: [3, 3], name: "CUE +1 · PER +0 · CON +2" },
    { r: [4, 4], name: "CUE +0 · PER +1 · CON +2" }, { r: [5, 5], name: "CUE +1 · PER +2 · CON +0" }, { r: [6, 6], name: "CUE +0 · PER +2 · CON +1" }
  ], ICON("tabla"), "Cada fila da los modificadores de los tres atributos."),
  tabla("Modificador por atributo (1d6)", "1d6", [
    { r: [1, 1], name: "−1 (pésimo)" }, { r: [2, 4], name: "+0 (promedio)" }, { r: [5, 5], name: "+1 (bueno)" }, { r: [6, 6], name: "+2 (experto)" }
  ], ICON("tabla"), "Método alternativo: 1d6 por cada atributo."),
  tabla("Características del fantasma (1d12)", "1d12", CARACTERISTICAS.filter(c => c.system.tabla > 0).map(c => ({ r: [c.system.tabla, c.system.tabla], name: c.name, desc: c.system.efecto, img: c.img }))),
  tabla("Pruebas paranormales (1d12)", "1d12", PRUEBAS.filter(p => p.system.tabla > 0).map(p => ({ r: [p.system.tabla, p.system.tabla], name: p.name, desc: p.system.tipo === "mixta" ? "Circunstancial (grabadora) / concluyente (spiritbox)" : p.system.tipo === "concluyente" ? "Concluyente: 100 subs" : "Circunstancial: 50 subs", img: p.img }))),
  tabla("Pánico (1d6)", "1d6", [
    { r: [1, 1], name: "Colapso total", desc: "Un ataque reduce sus PV a cero." }, { r: [2, 2], name: "Visión de túnel", desc: "Huye sin importarle nada; pierde 1d6 PV." },
    { r: [3, 3], name: "Respuesta violenta", desc: "Ataca a quien tenga al lado o se hiere a sí mismo (1d6 PV)." }, { r: [4, 4], name: "Enajenación", desc: "Corre en busca del ente." },
    { r: [5, 5], name: "Colapso menor", desc: "Inconsciente, pierde 3 PV." }, { r: [6, 6], name: "Disposición inquebrantable", desc: "Mantiene la compostura (+1 EM)." }
  ], UI("panico")),
  tabla("Encuentro en fase de caza (1d6)", "1d6", [
    { r: [1, 1], name: "Pifia del ente", desc: "El investigador escapa ileso física y mentalmente." },
    { r: [2, 3], name: "Fallo del ente", desc: "Por poco. El investigador pierde EM (a elección del productor)." },
    { r: [4, 6], name: "Éxito del ente", desc: "El fantasma acaba con la vida del investigador." }
  ], ICON("ghost-generico")),
  tabla("Cambio de fase con PdE (1d6)", "1d6", [
    { r: [1, 2], name: "Fase de aturdimiento" }, { r: [3, 4], name: "Fase de alerta" }, { r: [5, 6], name: "Fase de caza" }
  ], ICON("macro-pde")),
  tabla("Eventos paranormales (1d12)", "1d12", EVENTOS.map((e, i) => ({ r: [i + 1, i + 1], name: e })), ICON("tipo-evento"), "Sucesos breves para animar la investigación."),
  tabla("Tipo de ente al azar (1d30)", "1d30", PHASMO.map((g, i) => ({ r: [i + 1, i + 1], name: g.name === g.en ? g.name : `${g.name} (${g.en})`, img: PI(`phasmo-${g.key}`) })), ICON("ghost-generico"), "Elige el ente de tu caso al azar."),
  tabla("Generador · Tipo de episodio", "1d6", seq(["Documental periodístico", "Streaming en directo", "Documental testimonial", "Metraje encontrado", "Documental de observación", "Documental participativo"])),
  tabla("Generador · El gancho", "1d6", seq(["La llamada de un conocido", "Contacto de las autoridades", "Un correo electrónico anónimo", "Una noticia en la sección de sucesos", "Una leyenda urbana", "Comentarios en redes sociales"])),
  tabla("Generador · Localización", "1d6", seq(["Exploración urbana; lugares en ruinas", "Castillos; edificaciones antiguas", "Monasterios; centros religiosos", "Colegios; institutos", "Hoteles; apartamentos; casas habitadas", "Hospitales; morgues; cementerios"])),
  tabla("Generador · Encendiendo la mecha", "1d6", seq(["Alguien desapareció / murió hace tiempo", "Extrañas marcas en las paredes", "Sonidos / lamentos fuera de lugar", "Nadie quiere volver a entrar allí", "Apariciones", "Movimiento de objetos sin control"]))
];
T.forEach((t, i) => { t.sort = (i + 1) * 100; add("tablas", t); });

/* ----------------------------- Macros ----------------------------- */
const macro = (name, img, command) => {
  const _id = id(`macros:${name}`);
  return base({ _id, _key: `!macros!${_id}`, name, type: "script", img, scope: "global", command, author: null, ownership: { default: 2 } });
};
const actorSel = `const actor = canvas.tokens?.controlled[0]?.actor ?? game.user.character;
if (!actor) return ui.notifications.warn("Selecciona un token o asigna un personaje a tu usuario.");`;
const M = [
  macro("Tirada de investigación", ICON("macro-dado"), `${actorSel}\nactor.tirarAtributo("per");`),
  macro("Tirada de CUE (rápida)", ICON("macro-dado"), `${actorSel}\nactor.tirarAtributo("cue", { rapido: true });`),
  macro("Tirada de PER (rápida)", ICON("macro-dado"), `${actorSel}\nactor.tirarAtributo("per", { rapido: true });`),
  macro("Tirada de CON (rápida)", ICON("macro-dado"), `${actorSel}\nactor.tirarAtributo("con", { rapido: true });`),
  macro("Tirada del productor (1d6)", ICON("macro-dado"), `game.detv.tirada({ label: "Tirada del productor" });`),
  macro("Gastar Punto de Escalofrío", ICON("macro-pde"), `game.detv.pde.gastarGrupoDialogo();`),
  macro("Productor: cambiar fase (PdE)", ICON("macro-pde"), `game.detv.pde.gastarProductor();`),
  macro("Reiniciar PdE (nuevo episodio)", ICON("macro-pde"), `game.detv.pde.reiniciar();`),
  macro("Mostrar / ocultar panel de PdE", ICON("macro-pde"), `game.settings.set("dark-explorers", "mostrarHUD", !game.settings.get("dark-explorers", "mostrarHUD"));`),
  macro("Generar caso (4d6)", ICON("macro-caso"), `game.detv.generarCaso();`),
  macro("Generar fantasma aleatorio", ICON("ghost-generico"), `game.detv.generarFantasma();`),
  macro("Publicar episodio", ICON("macro-canal"), `game.detv.publicarEpisodio();`),
  macro("Iniciar caza (alerta interactiva)", ICON("ghost-generico"), `const f = canvas.scene?.tokens.find(t => t.actor?.type === "fantasma")?.actor;\nif (f) f.iniciarCaza(); else game.detv.caza.iniciar({ duracion: 30 });`),
  macro("Terminar caza", ICON("ghost-generico"), `game.detv.caza.terminar();`),
  macro("Pérdida colectiva de EM", ICON("macro-fx"), `game.detv.drenaje();`),
  macro("Evento paranormal (1d12)", ICON("tipo-evento"), `game.detv.eventoAleatorio();`),
  macro("Grabar / pausar (REC)", ICON("macro-canal"), `game.detv.rec("toggle");`),
  macro("Activar / desactivar directo", ICON("macro-canal"), `game.settings.set("dark-explorers", "directo", !game.settings.get("dark-explorers", "directo"));`),
  macro("Efecto: parpadeo de luces", ICON("macro-fx"), `game.detv.fx.emitir("parpadeo");`),
  macro("Efecto: interferencia", ICON("macro-fx"), `game.detv.fx.emitir("interferencia");`),
  macro("Efecto: escalofrío", ICON("macro-fx"), `game.detv.fx.emitir("escalofrio");`),
  macro("Efecto: golpe seco", ICON("macro-fx"), `game.detv.fx.emitir("golpe");`),
  macro("Efecto: pitido EMF", ICON("macro-fx"), `game.detv.fx.emitir("emf");`),
  macro("Efecto: comienza la caza", ICON("macro-fx"), `game.detv.fx.emitir("caza");`)
];
M.forEach((m, i) => { m.sort = (i + 1) * 100; add("macros", m); });

/* ----------------------------- Escritura ----------------------------- */
fs.rmSync(SRC, { recursive: true, force: true });
fs.rmSync(OUT, { recursive: true, force: true });
const slug = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "");
for (const [pack, docs] of Object.entries(packs)) {
  const dir = path.join(SRC, pack);
  fs.mkdirSync(dir, { recursive: true });
  for (const d of docs) fs.writeFileSync(path.join(dir, `${slug(d.name)}_${d._id}.json`), JSON.stringify(d, null, 2));
  await compilePack(dir, path.join(OUT, pack), { log: false });
  console.log(pack.padEnd(16), docs.length);
}
