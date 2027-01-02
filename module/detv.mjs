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
import { generacion } from "./compat.mjs";
import { PHASMO } from "./data/phasmo.mjs";
import { registrarReglas } from "./apps/reglas.mjs";
import { accesible, activarTeclado } from "./util.mjs";
import { SalaControl, refrescarSala } from "./apps/sala.mjs";
import { registrarSoporte } from "./soporte.mjs";
import { t, D } from "./i18n.mjs";

registrarSoporte({ id: "dark-explorers", tipo: "system", titulo: D("dark-explorers.Datos._.DarkExplorersTvDetv", "Dark Explorers TV (DETV)"), repo: "https://github.com/elfonochasis/foundryvtt_darkexplorers" });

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
  if (game.release.generation < 14) { const { ActorSheet, ItemSheet } = foundry.appv1.sheets; DSC.unregisterSheet(Actor, "core", ActorSheet); DSC.unregisterSheet(Item, "core", ItemSheet); } // v13: solo ella registra hojas propias del núcleo
  DSC.registerSheet(Actor, SYSTEM_ID, InvestigadorSheet, { types: ["investigador"], makeDefault: true, label: t("dark-explorers.UI.DetvExpedienteDeInvestigador") });
  DSC.registerSheet(Actor, SYSTEM_ID, FantasmaSheet, { types: ["fantasma"], makeDefault: true, label: t("dark-explorers.UI.DetvExpedienteClasificado") });
  DSC.registerSheet(Actor, SYSTEM_ID, PnjSheet, { types: ["pnj"], makeDefault: true, label: "DETV · Testigo" });
  DSC.registerSheet(Actor, SYSTEM_ID, CanalSheet, { types: ["canal"], makeDefault: true, label: "DETV · YouVideo Studio" });
  DSC.registerSheet(Item, SYSTEM_ID, DetvItemSheet, { makeDefault: true, label: t("dark-explorers.UI.DetvFichaDeObjeto") });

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

  reg("pdeProductor", { name: t("dark-explorers.UI.PdeDelProductor"), scope: "world", config: false, type: Number, default: 5, onChange: hud });
  reg("pdeGrupo", { name: t("dark-explorers.UI.PdeDelGrupo"), scope: "world", config: false, type: Number, default: 0, onChange: hud });
  reg("pdeTotal", {
    name: t("dark-explorers.UI.PuntosDeEscalofrioEnJuego"),
    hint: t("dark-explorers.UI.TantosComoIntegrantesDeLaMesa"),
    scope: "world", config: true, type: Number, default: 5, onChange: hud
  });
  reg("subsCircunstancial", { name: t("dark-explorers.UI.SuscriptoresPorPruebaCircunstancial"), scope: "world", config: true, type: Number, default: 50 });
  reg("subsConcluyente", { name: t("dark-explorers.UI.SuscriptoresPorPruebaConcluyente"), scope: "world", config: true, type: Number, default: 100 });
  reg("canalActivo", { name: t("dark-explorers.UI.CanalActivo"), scope: "world", config: false, type: String, default: "" });
  const osd = () => { mesa.renderOSD(); renderHUD(); };
  registrarReglas({ "*": refrescarTodo });
  reg("recInicio", { scope: "world", config: false, type: Number, default: 0, onChange: osd });
  reg("recAcumulado", { scope: "world", config: false, type: Number, default: 0, onChange: osd });
  reg("directo", { name: t("dark-explorers.UI.ChatDelDirectoActivo"), scope: "world", config: false, type: Boolean, default: false, onChange: () => { mesa.directo.render(); osd(); } });
  reg("posicionOSD", {
    name: t("dark-explorers.UI.PosicionDelRelojRec"), scope: "client", config: true, type: String, default: "abajo",
    choices: { abajo: t("dark-explorers.UI.AbajoSobreLaBarraDeMacros"), arriba: t("dark-explorers.UI.ArribaEnElCentro"), izquierda: t("dark-explorers.UI.ArribaALaIzquierda"), derecha: t("dark-explorers.UI.ArribaALaDerecha") },
    onChange: () => mesa.renderOSD()
  });
  reg("mostrarOSD", { name: t("dark-explorers.UI.MostrarElRelojRecDeLa"), scope: "client", config: true, type: Boolean, default: true, onChange: () => mesa.renderOSD() });
  reg("mostrarDirecto", { name: t("dark-explorers.UI.MostrarElPanelDelChatDel"), hint: t("dark-explorers.UI.MensajesDelPublicoSimuladoODe"), scope: "client", config: true, type: Boolean, default: true, onChange: () => mesa.directo.render() });
  reg("mostrarHUD", { name: t("dark-explorers.UI.MostrarElPanelDePuntosDe"), scope: "client", config: true, type: Boolean, default: true, onChange: hud });
  reg("hudPlegado", { scope: "client", config: false, type: Boolean, default: false, onChange: hud });
  reg("hudPos", { scope: "client", config: false, type: Object, default: {} });
  reg("efectosReducidos", {
    name: t("dark-explorers.UI.EfectosVisualesSuavesFotosensibilidad"),
    hint: t("dark-explorers.UI.SustituyeLosParpadeosRapidosPorTransicio"),
    scope: "client", config: true, type: Boolean, default: false
  });
  reg("efectosSonido", { name: t("dark-explorers.UI.SonidosAmbientalesSintetizados"), scope: "client", config: true, type: Boolean, default: true });
  reg("efectosFicha", {
    name: t("dark-explorers.UI.GranoYLineasDeEscaneoEn"),
    scope: "client", config: true, type: Boolean, default: true,
    onChange: v => document.body.classList.toggle("detv-sin-grano", !v)
  });
}

function registrarAtajos() {
  const kb = (name, data) => game.keybindings.register(SYSTEM_ID, name, { editable: [], ...data });
  kb("hud", { name: t("dark-explorers.UI.MostrarOcultarPanelDePde"), onDown: () => { game.settings.set(SYSTEM_ID, "mostrarHUD", !game.settings.get(SYSTEM_ID, "mostrarHUD")); return true; } });
  kb("gastar", { name: t("dark-explorers.UI.GastarUnPuntoDeEscalofrio"), onDown: () => { pde.gastarGrupoDialogo(); return true; } });
  kb("rec", { name: t("dark-explorers.UI.GrabarPausarProductor"), restricted: true, onDown: () => { mesa.rec("toggle"); return true; } });
  kb("parpadeo", { name: t("dark-explorers.UI.EfectoParpadeoProductor"), restricted: true, onDown: () => { fx.emitir("parpadeo"); return true; } });
  kb("golpe", { name: t("dark-explorers.UI.EfectoGolpeSecoProductor"), restricted: true, onDown: () => { fx.emitir("golpe"); return true; } });
  kb("sala", { name: t("dark-explorers.UI.SalaDeControlProductor"), restricted: true, onDown: () => { SalaControl.abrir(); return true; } });
  kb("evento", { name: t("dark-explorers.UI.EventoParanormalAleatorioProductor"), restricted: true, onDown: () => { mesa.eventoAleatorio(); return true; } });
}

function registrarHelpers() {
  const H = Handlebars;
  H.registerHelper("detvEq", (a, b) => a == b);
  H.registerHelper("detvOr", (...args) => args.slice(0, -1).some(Boolean));
  H.registerHelper("detvSigned", n => (Number(n) >= 0 ? `+${Number(n)}` : `${Number(n)}`));
  H.registerHelper("detvIcon", n => `${SYSTEM_PATH}/icons/ui/${n}.svg`);
  H.registerHelper("detvDie", n => `${SYSTEM_PATH}/icons/ui/d${n}.svg`);
  H.registerHelper("detvRange", n => Array.from({ length: Math.min(200, Number(n) || 0) }, (_, i) => i + 1));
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
      whisper: [game.user.id], speaker: { alias: t("dark-explorers.UI.DarkExplorersTv") },
      flags: { [SYSTEM_ID]: { card: "bienvenida", usado: {} } },
      content: `<div class="detv-card detv-bienvenida"><div class="detv-rec">${t("dark-explorers.UI.Rec2")}</div>
        <h3>${nuevo ? t("dark-explorers.UI.BienvenidoProductor") : t("dark-explorers.UI.NovedadesDeDarkExplorersTv")}</h3>
        ${nuevo ? `<ol><li>${t("dark-explorers.UI.CreaOImportaUn")} <b>${t("dark-explorers.UI.Canal")}</b>.</li><li>${t("dark-explorers.UI.LosJugadoresArrastranUn")} <b>arquetipo</b> ${t("dark-explorers.UI.ASuInvestigadorYObtienenAtributos")}</li>
        <li>${t("dark-explorers.UI.MontaTuFantasmaYPulsa")} <i>${t("dark-explorers.UI.ReiniciarPde")}</i> ${t("dark-explorers.UI.EnElPanel")}</li></ol>`
        : `<ul><li>${t("dark-explorers.UI.ChatDelDirectoConectableA")} <b>${t("dark-explorers.UI.Twitch")}</b> ${t("dark-explorers.UI.YPublicoSimuladoConMuchaMas")}</li>
        <li>${t("dark-explorers.UI.Nueva")} <b>${t("dark-explorers.UI.GuiaDelProductorYConfiguracion")}</b> ${t("dark-explorers.UI.EnElCompendioDelManual")}</li><li>${t("dark-explorers.UI.FichasQueSeAdaptanAlAncho")}</li></ul>`}
        <p>${t("dark-explorers.UI.PorDefectoSeJuegaConLas2")} <i>${t("dark-explorers.UI.ConfigurarReglasYExtras")}</i>.</p>
        <footer class="dc-btns"><button type="button" data-detv-action="abrir-guia"><i class="fa-solid fa-book-open"></i> ${t("dark-explorers.UI.AbrirLaGuia")}</button></footer></div>`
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
    name: "detv-nocturno", description: t("dark-explorers.UI.DetvVisionNocturna"), category: t("dark-explorers.UI.DarkExplorersTv"),
    foreground: "#0b0f0c", background: "#8cff7a", outline: "#0b0f0c", edge: "#2f6b2a", texture: "none", material: "glass"
  }, "default");
  dice3d.addColorset({
    name: "detv-sangre", description: t("dark-explorers.UI.DetvCintaRoja"), category: t("dark-explorers.UI.DarkExplorersTv"),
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
      ...(game.user.isGM ? { detvSala: herramienta("detvSala", t("dark-explorers.UI.SalaDeControlDelProductor"), "fa-solid fa-tower-observation", 100, () => SalaControl.abrir()) } : {}),
      detvHud: herramienta("detvHud", t("dark-explorers.UI.PanelDePuntosDeEscalofrio"), "fa-solid fa-snowflake", 101,
        () => game.settings.set(SYSTEM_ID, "mostrarHUD", !game.settings.get(SYSTEM_ID, "mostrarHUD")))
    };
    if (Array.isArray(tokens.tools)) tokens.tools.push(...Object.values(tools));
    else Object.assign(tokens.tools, tools);
  } catch (err) {
    console.warn("DETV | No se pudieron añadir los botones de escena:", err);
  }
});

