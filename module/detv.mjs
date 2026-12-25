/**
 * Dark Explorers TV (DETV) para Foundry VTT v13.
 * Juego original de Jesús Muñoz (perversod20), CC BY-NC-SA 4.0.
 */
import { DETV, SYSTEM_ID, SYSTEM_PATH, SOCKET } from "./config.mjs";
import * as models from "./data/models.mjs";
import { DetvActor, DetvItem } from "./documents.mjs";
import { InvestigadorSheet, FantasmaSheet, PnjSheet, CanalSheet } from "./sheets/actor-sheets.mjs";
import { DetvItemSheet } from "./sheets/item-sheet.mjs";
import * as dice from "./dice.mjs";
import * as pde from "./pde.mjs";
import * as fx from "./fx.mjs";
import * as canal from "./canal.mjs";
import { onRenderChatMessage } from "./chat.mjs";
import { renderHUD } from "./apps/hud.mjs";
import * as mesa from "./mesa.mjs";
import { quitarHojaCore, generacion } from "./compat.mjs";
import { PHASMO } from "./data/phasmo.mjs";
import { registrarReglas } from "./apps/reglas.mjs";
import { accesible, activarTeclado } from "./util.mjs";
import { SalaControl, refrescarSala } from "./apps/sala.mjs";
import { registrarSoporte } from "./soporte.mjs";

registrarSoporte({ id: "dark-explorers", tipo: "system", titulo: "Dark Explorers TV (DETV)", repo: "https://github.com/elfonochasis/foundryvtt_darkexplorers" });

/** Re-renderiza la interfaz del sistema tras cambiar reglas o extras. */
export function refrescarTodo() {
  renderHUD();
  mesa.renderOSD();
  mesa.directo.render();
  mesa.iniciarRecordatorios();
  activarTeclado();
  game.detv?.sala?.rendered && game.detv.sala.render();
  for (const app of foundry.applications.instances.values()) {
    if (app.document && ["Actor", "Item"].includes(app.document.documentName) && app.rendered) app.render();
  }
}

Hooks.once("init", () => {
  console.log(`DETV | Encendiendo la cámara… ● REC (Foundry v${generacion()})`);

  CONFIG.DETV = DETV;
  for (const g of PHASMO) DETV.phasmo[g.key] = g;
  CONFIG.Actor.documentClass = DetvActor;
  CONFIG.Item.documentClass = DetvItem;

  Object.assign(CONFIG.Actor.dataModels, {
    investigador: models.InvestigadorData,
    fantasma: models.FantasmaData,
    pnj: models.PnjData,
    canal: models.CanalData
  });
  Object.assign(CONFIG.Item.dataModels, {
    gadget: models.GadgetData,
    arquetipo: models.ArquetipoData,
    caracteristica: models.CaracteristicaData,
    prueba: models.PruebaData
  });

  CONFIG.Actor.trackableAttributes = {
    investigador: { bar: ["pv", "em"], value: [] },
    pnj: { bar: ["pv"], value: [] },
    fantasma: { bar: ["actividad"], value: [] },
    canal: { bar: [], value: ["suscriptores"] }
  };

  CONFIG.statusEffects = DETV.statusEffects;
  CONFIG.specialStatusEffects.DEFEATED = "muerto";

  // Fichas
  const DSC = foundry.applications.apps.DocumentSheetConfig;
  quitarHojaCore(DSC, Actor, foundry.appv1?.sheets?.ActorSheet);
  quitarHojaCore(DSC, Item, foundry.appv1?.sheets?.ItemSheet);
  DSC.registerSheet(Actor, SYSTEM_ID, InvestigadorSheet, { types: ["investigador"], makeDefault: true, label: "DETV · Expediente de investigador" });
  DSC.registerSheet(Actor, SYSTEM_ID, FantasmaSheet, { types: ["fantasma"], makeDefault: true, label: "DETV · Expediente clasificado" });
  DSC.registerSheet(Actor, SYSTEM_ID, PnjSheet, { types: ["pnj"], makeDefault: true, label: "DETV · Testigo" });
  DSC.registerSheet(Actor, SYSTEM_ID, CanalSheet, { types: ["canal"], makeDefault: true, label: "DETV · YouVideo Studio" });
  DSC.registerSheet(Item, SYSTEM_ID, DetvItemSheet, { makeDefault: true, label: "DETV · Ficha de objeto" });

  registrarAjustes();
  registrarHelpers();

  foundry.applications.handlebars.loadTemplates([
    `${SYSTEM_PATH}/templates/actor/partials/vitales.hbs`,
    `${SYSTEM_PATH}/templates/chat/lectura.hbs`
  ]);

  game.detv = {
    config: DETV, tirada: dice.tirada, pde, fx, canal, mesa, caza: mesa.caza, directo: mesa.directo,
    generarCaso: canal.generarCaso, publicarEpisodio: canal.publicarEpisodio, generarFantasma: canal.generarFantasma,
    drenaje: mesa.drenaje, eventoAleatorio: mesa.eventoAleatorio, rec: mesa.rec,
    salaControl: () => SalaControl.abrir(), sala: null
  };

  registrarAtajos();
});

function registrarAjustes() {
  const reg = (key, data) => game.settings.register(SYSTEM_ID, key, data);
  const hud = () => renderHUD();

  reg("pdeProductor", { name: "PdE del productor", scope: "world", config: false, type: Number, default: 5, onChange: hud });
  reg("pdeGrupo", { name: "PdE del grupo", scope: "world", config: false, type: Number, default: 0, onChange: hud });
  reg("pdeTotal", {
    name: "Puntos de Escalofrío en juego",
    hint: "Tantos como integrantes de la mesa, productor incluido.",
    scope: "world", config: true, type: Number, default: 5, onChange: hud
  });
  reg("subsCircunstancial", { name: "Suscriptores por prueba circunstancial", scope: "world", config: true, type: Number, default: 50 });
  reg("subsConcluyente", { name: "Suscriptores por prueba concluyente", scope: "world", config: true, type: Number, default: 100 });
  reg("canalActivo", { name: "Canal activo", scope: "world", config: false, type: String, default: "" });
  const osd = () => { mesa.renderOSD(); renderHUD(); };
  registrarReglas({ "*": refrescarTodo });
  reg("recInicio", { scope: "world", config: false, type: Number, default: 0, onChange: osd });
  reg("recAcumulado", { scope: "world", config: false, type: Number, default: 0, onChange: osd });
  reg("directo", { name: "Chat del directo activo", scope: "world", config: false, type: Boolean, default: false, onChange: () => { mesa.directo.render(); osd(); } });
  reg("posicionOSD", {
    name: "Posición del reloj REC", scope: "client", config: true, type: String, default: "abajo",
    choices: { abajo: "Abajo, sobre la barra de macros", arriba: "Arriba, en el centro", izquierda: "Arriba a la izquierda", derecha: "Arriba a la derecha" },
    onChange: () => mesa.renderOSD()
  });
  reg("mostrarOSD", { name: "Mostrar el reloj REC de la grabación", scope: "client", config: true, type: Boolean, default: true, onChange: () => mesa.renderOSD() });
  reg("mostrarDirecto", { name: "Mostrar el panel del chat del directo", hint: "Mensajes del público (simulado o de Twitch) cuando el productor activa el modo directo.", scope: "client", config: true, type: Boolean, default: true, onChange: () => mesa.directo.render() });
  reg("mostrarHUD", { name: "Mostrar el panel de Puntos de Escalofrío", scope: "client", config: true, type: Boolean, default: true, onChange: hud });
  reg("hudPlegado", { scope: "client", config: false, type: Boolean, default: false, onChange: hud });
  reg("hudPos", { scope: "client", config: false, type: Object, default: {} });
  reg("efectosReducidos", {
    name: "Efectos visuales suaves (fotosensibilidad)",
    hint: "Sustituye los parpadeos rápidos por transiciones lentas.",
    scope: "client", config: true, type: Boolean, default: false
  });
  reg("efectosSonido", { name: "Sonidos ambientales sintetizados", scope: "client", config: true, type: Boolean, default: true });
  reg("efectosFicha", {
    name: "Grano y líneas de escaneo en las fichas",
    scope: "client", config: true, type: Boolean, default: true,
    onChange: v => document.body.classList.toggle("detv-sin-grano", !v)
  });
}

function registrarAtajos() {
  const kb = (name, data) => game.keybindings.register(SYSTEM_ID, name, { editable: [], ...data });
  kb("hud", { name: "Mostrar/ocultar panel de PdE", onDown: () => { game.settings.set(SYSTEM_ID, "mostrarHUD", !game.settings.get(SYSTEM_ID, "mostrarHUD")); return true; } });
  kb("gastar", { name: "Gastar un Punto de Escalofrío", onDown: () => { pde.gastarGrupoDialogo(); return true; } });
  kb("rec", { name: "Grabar / pausar (productor)", restricted: true, onDown: () => { mesa.rec("toggle"); return true; } });
  kb("parpadeo", { name: "Efecto: parpadeo (productor)", restricted: true, onDown: () => { fx.emitir("parpadeo"); return true; } });
  kb("golpe", { name: "Efecto: golpe seco (productor)", restricted: true, onDown: () => { fx.emitir("golpe"); return true; } });
  kb("sala", { name: "Sala de control (productor)", restricted: true, onDown: () => { SalaControl.abrir(); return true; } });
  kb("evento", { name: "Evento paranormal aleatorio (productor)", restricted: true, onDown: () => { mesa.eventoAleatorio(); return true; } });
}

function registrarHelpers() {
  const H = Handlebars;
  H.registerHelper("detvEq", (a, b) => a == b);
  H.registerHelper("detvOr", (...args) => args.slice(0, -1).some(Boolean));
  H.registerHelper("detvSigned", n => (Number(n) >= 0 ? `+${Number(n)}` : `${Number(n)}`));
  H.registerHelper("detvIcon", n => `${SYSTEM_PATH}/icons/ui/${n}.svg`);
  H.registerHelper("detvDie", n => `${SYSTEM_PATH}/icons/ui/d${n}.svg`);
  H.registerHelper("detvRange", n => Array.from({ length: Number(n) || 0 }, (_, i) => i + 1));
  H.registerHelper("detvUpper", s => String(s ?? "").toUpperCase());
}

Hooks.once("ready", async () => {
  game.socket.on(SOCKET, async data => {
    await pde.handleSocket(data);
    fx.handleSocket(data);
    await mesa.handleSocket(data);
  });
  mesa.renderOSD();
  mesa.directo.render();
  mesa.iniciarRecordatorios();
  activarTeclado();
  document.body.classList.toggle("detv-sin-grano", !game.settings.get(SYSTEM_ID, "efectosFicha"));
  await renderHUD();
  if (game.user.isGM && !game.settings.get(SYSTEM_ID, "canalActivo")) {
    const c = game.actors.find(a => a.type === "canal");
    if (c) await game.settings.set(SYSTEM_ID, "canalActivo", c.id);
  }
  if (game.user.isGM && game.user.getFlag(SYSTEM_ID, "bienvenida") !== "1.3") {
    const nuevo = !game.user.getFlag(SYSTEM_ID, "bienvenida");
    await game.user.setFlag(SYSTEM_ID, "bienvenida", "1.3");
    ChatMessage.create({
      whisper: [game.user.id], speaker: { alias: "Dark Explorers TV" },
      flags: { [SYSTEM_ID]: { card: "bienvenida", usado: {} } },
      content: `<div class="detv-card detv-bienvenida"><div class="detv-rec">● REC</div>
        <h3>${nuevo ? "Bienvenido, productor" : "Novedades de Dark Explorers TV"}</h3>
        ${nuevo ? `<ol><li>Crea o importa un <b>Canal</b>.</li><li>Los jugadores arrastran un <b>arquetipo</b> a su investigador y obtienen atributos.</li>
        <li>Monta tu fantasma y pulsa <i>Reiniciar PdE</i> en el panel.</li></ol>`
        : `<ul><li>Chat del directo conectable a <b>Twitch</b> y público simulado con mucha más variedad.</li>
        <li>Nueva <b>Guía del productor y configuración</b> en el compendio del manual.</li><li>Fichas que se adaptan al ancho de la ventana.</li></ul>`}
        <p>Por defecto se juega con las reglas del manual; lo demás se activa en <i>Configurar reglas y extras</i>.</p>
        <footer class="dc-btns"><button type="button" data-detv-action="abrir-guia"><i class="fa-solid fa-book-open"></i> Abrir la guía</button></footer></div>`
    });
  }
});

Hooks.on("renderChatMessageHTML", (message, html) => { onRenderChatMessage(message, html); accesible(html); });
Hooks.on("renderApplicationV2", (app, element) => { if (element?.classList?.contains("detv")) accesible(element); });

// El público del directo reacciona a las tiradas
Hooks.on("createChatMessage", message => {
  const r = message.flags?.[SYSTEM_ID]?.resultado;
  if (r && !message.whisper?.length) mesa.directo.reaccionar(r);
});

// Dados en 3D con el color del sistema
Hooks.once("diceSoNiceReady", dice3d => {
  dice3d.addColorset({
    name: "detv-nocturno", description: "DETV · Visión nocturna", category: "Dark Explorers TV",
    foreground: "#0b0f0c", background: "#8cff7a", outline: "#0b0f0c", edge: "#2f6b2a", texture: "none", material: "glass"
  }, "default");
  dice3d.addColorset({
    name: "detv-sangre", description: "DETV · Cinta roja", category: "Dark Explorers TV",
    foreground: "#ffffff", background: "#7a1410", outline: "#000000", edge: "#ff3b30", texture: "none", material: "metal"
  });
});

// La sala de control se mantiene al día
for (const h of ["updateActor", "createItem", "updateItem", "deleteItem", "createActor", "deleteActor", "createToken", "deleteToken", "canvasReady"]) Hooks.on(h, refrescarSala);

// Refrescar las fichas de investigador cuando cambia el nivel del canal
Hooks.on("updateActor", (actor, changes) => {
  if (actor.type !== "canal" || !foundry.utils.hasProperty(changes, "system.suscriptores")) return;
  for (const a of game.actors) if (a.type === "investigador" && a.sheet?.rendered) a.sheet.render();
});

// Las fichas de fantasma solo son visibles para el productor por defecto
Hooks.on("preCreateActor", (actor, data) => {
  if (actor.type === "fantasma" && !data.ownership) actor.updateSource({ ownership: { default: CONST.DOCUMENT_OWNERSHIP_LEVELS.NONE } });
});

// Barra de control de escena: botón rápido del panel
Hooks.on("getSceneControlButtons", controls => {
  try {
    // v13 y v14: objeto de controles indexado por nombre; algunas versiones antiguas usaban un array
    const tokens = Array.isArray(controls) ? controls.find(c => c.name === "token" || c.name === "tokens") : (controls.tokens ?? controls.token);
    if (!tokens?.tools) return;
    const herramienta = (name, title, icon, order, onChange) => ({ name, title, icon, order, button: true, visible: true, onChange });
    const tools = {
      ...(game.user.isGM ? { detvSala: herramienta("detvSala", "Sala de control del productor", "fa-solid fa-tower-observation", 100, () => SalaControl.abrir()) } : {}),
      detvHud: herramienta("detvHud", "Panel de Puntos de Escalofrío", "fa-solid fa-snowflake", 101,
        () => game.settings.set(SYSTEM_ID, "mostrarHUD", !game.settings.get(SYSTEM_ID, "mostrarHUD")))
    };
    if (Array.isArray(tokens.tools)) tokens.tools.push(...Object.values(tools));
    else Object.assign(tokens.tools, tools);
  } catch (err) {
    console.warn("DETV | No se pudieron añadir los botones de escena:", err);
  }
});

