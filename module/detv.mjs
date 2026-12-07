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
import { PHASMO } from "./data/phasmo.mjs";

Hooks.once("init", () => {
  console.log("DETV | Encendiendo la cámara… ● REC");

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
  DSC.unregisterSheet(Actor, "core", foundry.appv1.sheets.ActorSheet);
  DSC.unregisterSheet(Item, "core", foundry.appv1.sheets.ItemSheet);
  DSC.registerSheet(Actor, SYSTEM_ID, InvestigadorSheet, { types: ["investigador"], makeDefault: true, label: "DETV · Expediente de investigador" });
  DSC.registerSheet(Actor, SYSTEM_ID, FantasmaSheet, { types: ["fantasma"], makeDefault: true, label: "DETV · Expediente clasificado" });
  DSC.registerSheet(Actor, SYSTEM_ID, PnjSheet, { types: ["pnj"], makeDefault: true, label: "DETV · Testigo" });
  DSC.registerSheet(Actor, SYSTEM_ID, CanalSheet, { types: ["canal"], makeDefault: true, label: "DETV · YouVideo Studio" });
  DSC.registerSheet(Item, SYSTEM_ID, DetvItemSheet, { makeDefault: true, label: "DETV · Ficha de objeto" });

  registrarAjustes();
  registrarHelpers();

  foundry.applications.handlebars.loadTemplates([
    `${SYSTEM_PATH}/templates/actor/partials/vitales.hbs`
  ]);

  game.detv = {
    config: DETV, tirada: dice.tirada, pde, fx, canal, mesa, caza: mesa.caza, directo: mesa.directo,
    generarCaso: canal.generarCaso, publicarEpisodio: canal.publicarEpisodio, generarFantasma: canal.generarFantasma,
    drenaje: mesa.drenaje, eventoAleatorio: mesa.eventoAleatorio, rec: mesa.rec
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
  reg("pdeInicio", {
    name: "Reparto inicial de los PdE",
    hint: "Por defecto empiezan todos en manos del productor. La regla opcional los reparte en una reserva común.",
    scope: "world", config: true, type: String, default: "productor",
    choices: { productor: "Todos para el productor (regla básica)", comun: "Reserva común: mitad para el grupo (regla opcional)" }
  });
  reg("sumarModificador", {
    name: "Sumar el atributo en las tiradas básicas",
    hint: "El manual usa el atributo para que el productor module el resultado. Activa esta opción para sumarlo al dado (1 y 6 naturales siguen siendo pifia y crítico).",
    scope: "world", config: true, type: Boolean, default: false
  });
  reg("botonMitigar", {
    name: "Ofrecer «mitigar con PdE» al perder EM",
    scope: "world", config: true, type: Boolean, default: true
  });
  reg("subsCircunstancial", { name: "Suscriptores por prueba circunstancial", scope: "world", config: true, type: Number, default: 50 });
  reg("subsConcluyente", { name: "Suscriptores por prueba concluyente", scope: "world", config: true, type: Number, default: 100 });
  reg("canalActivo", { name: "Canal activo", scope: "world", config: false, type: String, default: "" });
  reg("efectoCazaAuto", {
    name: "Efecto ambiental al entrar en fase de caza",
    hint: "Lanza parpadeo y zumbido a todos los jugadores cuando un fantasma pasa a fase de caza (como en Phasmophobia). Revela algo a los jugadores: úsalo a tu gusto.",
    scope: "world", config: true, type: Boolean, default: false
  });
  reg("subsIdentificacion", { name: "Suscriptores por identificar el ente", hint: "Bonificación al publicar si la hipótesis del grupo coincide con el tipo de ente (estilo Phasmophobia).", scope: "world", config: true, type: Number, default: 100 });
  reg("duracionCaza", { name: "Duración de la caza (segundos)", hint: "Cuenta atrás de la alerta de caza interactiva.", scope: "world", config: true, type: Number, default: 30 });
  const osd = () => { mesa.renderOSD(); renderHUD(); };
  reg("recInicio", { scope: "world", config: false, type: Number, default: 0, onChange: osd });
  reg("recAcumulado", { scope: "world", config: false, type: Number, default: 0, onChange: osd });
  reg("directo", { name: "Chat del directo activo", scope: "world", config: false, type: Boolean, default: false, onChange: () => { mesa.directo.render(); osd(); } });
  reg("mostrarOSD", { name: "Mostrar el reloj REC de la grabación", scope: "client", config: true, type: Boolean, default: true, onChange: () => mesa.renderOSD() });
  reg("mostrarDirecto", { name: "Mostrar el chat simulado del directo", hint: "Comentarios de espectadores ficticios cuando el productor activa el modo directo.", scope: "client", config: true, type: Boolean, default: true, onChange: () => mesa.directo.render() });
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
  kb("evento", { name: "Evento paranormal aleatorio (productor)", restricted: true, onDown: () => { mesa.eventoAleatorio(); return true; } });
}

function registrarHelpers() {
  const H = Handlebars;
  H.registerHelper("detvEq", (a, b) => a == b);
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
  document.body.classList.toggle("detv-sin-grano", !game.settings.get(SYSTEM_ID, "efectosFicha"));
  await renderHUD();
  if (game.user.isGM && !game.settings.get(SYSTEM_ID, "canalActivo")) {
    const c = game.actors.find(a => a.type === "canal");
    if (c) await game.settings.set(SYSTEM_ID, "canalActivo", c.id);
  }
  if (game.user.isGM && !game.user.getFlag(SYSTEM_ID, "bienvenida")) {
    await game.user.setFlag(SYSTEM_ID, "bienvenida", true);
    ChatMessage.create({
      whisper: [game.user.id], speaker: { alias: "Dark Explorers TV" },
      content: `<div class="detv-card detv-bienvenida"><div class="detv-rec">● REC</div>
        <h3>Bienvenido, productor</h3>
        <p>Empieza por el compendio <b>DETV · Manual de referencia</b> (incluye una guía de uso del sistema).</p>
        <ol><li>Crea un actor <b>Canal</b> (o importa el del compendio).</li>
        <li>Los jugadores arrastran un <b>arquetipo</b> a su investigador y obtienen atributos.</li>
        <li>Monta tu fantasma (bestiario o generador) y pulsa <i>Reiniciar PdE</i> en el panel.</li></ol>
        <p class="detv-hint">El panel de Puntos de Escalofrío se puede arrastrar y plegar.</p></div>`
    });
  }
});

Hooks.on("renderChatMessageHTML", onRenderChatMessage);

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
  const tokens = controls.tokens ?? controls.token;
  if (!tokens?.tools) return;
  tokens.tools.detvHud = {
    name: "detvHud", title: "Panel de Puntos de Escalofrío", icon: "fa-solid fa-snowflake",
    order: 99, button: true, visible: true,
    onChange: () => game.settings.set(SYSTEM_ID, "mostrarHUD", !game.settings.get(SYSTEM_ID, "mostrarHUD"))
  };
});
