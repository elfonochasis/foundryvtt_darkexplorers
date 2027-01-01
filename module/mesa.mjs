/**
 * Herramientas de mesa: caza interactiva, reloj REC, chat del directo, drenaje colectivo y eventos.
 */
import { DETV, SYSTEM_ID, SOCKET } from "./config.mjs";
import { setting, render, formDialog, gmIds, esc, isResponsibleGM, audioCtx, volume, opt } from "./util.mjs";
import * as fx from "./fx.mjs";
import { EVENTOS } from "./data/phasmo.mjs";
import { canalActivo } from "./canal.mjs";
import { directo } from "./directo.mjs";
import { t as tr } from "./i18n.mjs";

export { directo };

/* ============================================================ */
/*  Socket                                                      */
/* ============================================================ */

export async function handleSocket(data) {
  switch (data.type) {
    case "caza":
      if (data.op === "start") caza.mostrar(data);
      else caza.ocultar();
      break;
    case "caza-respuesta":
      if (game.user.isGM) caza.registrar(data);
      break;
    case "marcar":
      if (isResponsibleGM()) {
        const m = game.messages.get(data.messageId);
        if (m) await m.setFlag(SYSTEM_ID, `usado.${data.accion}`, true);
      }
      break;
    case "directo":
    case "directo-msg":
      directo.handleSocket(data);
      break;
  }
}

/* ============================================================ */
/*  Caza interactiva                                            */
/* ============================================================ */

export const caza = {
  el: null, timer: null, latido: null, fin: 0, respuestas: {},

  iniciar({ duracion = 30, fantasma = "" } = {}) {
    if (!game.user.isGM) return;
    if (!opt("cazaInteractiva")) return ui.notifications.info(tr("dark-explorers.UI.LaAlertaDeCazaInteractivaEsta2"));
    const data = { type: "caza", op: "start", fin: Date.now() + duracion * 1000, fantasma };
    game.socket.emit(SOCKET, data);
    this.mostrar(data);
    directo.emitir("caza");
  },

  terminar() {
    if (!game.user.isGM) return;
    game.socket.emit(SOCKET, { type: "caza", op: "end" });
    this.ocultar();
  },

  async mostrar({ fin, fantasma }) {
    this.ocultar();
    this.fin = fin;
    this.respuestas = {};
    const isGM = game.user.isGM;
    const actor = game.user.character;
    const el = document.createElement("div");
    el.id = "detv-caza";
    el.className = `${isGM ? "gm" : "jugador"}${setting("efectosReducidos") ? " suave" : ""}`;
    el.innerHTML = await render("apps/caza.hbs", {
      isGM, actor, fantasma: isGM ? fantasma : null,
      opciones: [
        { accion: "esconderse", atributo: "per", label: tr("dark-explorers.UI.MeEscondo"), icon: "fa-solid fa-door-closed", hint: tr("dark-explorers.UI.PerEncontrarUnEsconditeATiempo") },
        { accion: "huir", atributo: "cue", label: tr("dark-explorers.UI.Huyo"), icon: "fa-solid fa-person-running", hint: tr("dark-explorers.UI.CueCorrerHaciaLaSalida") },
        { accion: "silencio", atributo: "con", label: tr("dark-explorers.UI.ContengoLaRespiracion"), icon: "fa-solid fa-volume-xmark", hint: tr("dark-explorers.UI.ConApagarEquipoYNoHacer") },
        { accion: "proteger", atributo: "con", label: tr("dark-explorers.UI.UsoUnaProteccion"), icon: "fa-solid fa-cross", hint: tr("dark-explorers.UI.CrucifijoInciensoSalElProductorDecide") }
      ]
    });
    document.body.appendChild(el);
    document.body.classList.add("detv-cazando");
    this.el = el;
    el.addEventListener("click", ev => this._click(ev));
    this.timer = setInterval(() => this._tick(), 250);
    this._tick();
    if (setting("efectosSonido")) this._latidos();
    fx.reproducir("parpadeo");
  },

  ocultar() {
    clearInterval(this.timer); clearInterval(this.latido);
    this.timer = this.latido = null;
    this.el?.remove(); this.el = null;
    document.body.classList.remove("detv-cazando");
  },

  _tick() {
    const left = Math.max(0, this.fin - Date.now());
    const t = this.el?.querySelector(".caza-tiempo");
    if (t) t.textContent = `${String(Math.floor(left / 60000)).padStart(2, "0")}:${String(Math.floor(left / 1000) % 60).padStart(2, "0")}`;
    if (left <= 0) {
      this.ocultar();
      if (game.user.isGM) ChatMessage.create({ whisper: gmIds(), speaker: { alias: tr("dark-explorers.UI.Productor") }, content: `<div class="detv-card detv-mini"><b>${tr("dark-explorers.UI.LaCazaHaTerminado")}</b> ${tr("dark-explorers.UI.DecideSiElEnteVuelveA")}</div>` });
    }
  },

  _latidos() {
    const beat = () => {
      const ctx = audioCtx(); if (!ctx) return;
      const t = ctx.currentTime, v = volume() * 0.5;
      [0, 0.18].forEach((off, i) => {
        const o = ctx.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(60 - i * 8, t + off);
        const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t + off);
        g.gain.exponentialRampToValueAtTime(v * (i ? .7 : 1), t + off + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + off + 0.22);
        o.connect(g).connect(ctx.destination); o.start(t + off); o.stop(t + off + 0.25);
      });
    };
    beat();
    this.latido = setInterval(beat, 700);
  },

  async _click(ev) {
    const b = ev.target.closest("[data-caza]");
    if (!b) return;
    const a = b.dataset.caza;
    if (a === "terminar") return this.terminar();
    if (a === "cerrar") return this.ocultar();
    const actor = game.user.character;
    if (!actor) return ui.notifications.warn(tr("dark-explorers.UI.AsignaUnInvestigadorATuUsuario2"));
    this.el.querySelectorAll("[data-caza]").forEach(x => x.classList.toggle("elegido", x === b));
    this.el.querySelectorAll(".caza-opciones button").forEach(x => (x.disabled = true));
    const label = b.dataset.label;
    if (a === "esconderse") await actor.toggleStatusEffect("escondido", { active: true });
    if (a === "proteger") {
      await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<div class="detv-card detv-mini"><b>${esc(actor.name)}</b> ${tr("dark-explorers.UI.UsaUnaProteccionDuranteLaCaza")}</div>` });
    } else {
      await actor.tirarAtributo(b.dataset.atributo, { rapido: true, label: tr("dark-explorers.UI.CazaLabel", { label }) });
    }
    game.socket.emit(SOCKET, { type: "caza-respuesta", actor: actor.name, label });
    if (game.user.isGM) this.registrar({ actor: actor.name, label });
  },

  registrar({ actor, label }) {
    this.respuestas[actor] = label;
    const ul = this.el?.querySelector(".caza-respuestas");
    if (ul) ul.innerHTML = Object.entries(this.respuestas).map(([n, l]) => `<li><b>${esc(n)}</b>: ${esc(l)}</li>`).join("");
  }
};

/* ============================================================ */
/*  Reloj REC (barra superior)                                  */
/* ============================================================ */

let osd = null, osdTimer = null;

export function grabando() { return setting("recInicio") > 0; }

export function tiempoGrabado() {
  const ini = setting("recInicio");
  return setting("recAcumulado") + (ini > 0 ? Date.now() - ini : 0);
}

export async function rec(op) {
  if (!game.user.isGM || !opt("relojREC")) return;
  if (op === "toggle") op = grabando() ? "pausa" : "play";
  if (op === "play" && !grabando()) await game.settings.set(SYSTEM_ID, "recInicio", Date.now());
  if (op === "pausa" && grabando()) {
    await game.settings.set(SYSTEM_ID, "recAcumulado", tiempoGrabado());
    await game.settings.set(SYSTEM_ID, "recInicio", 0);
  }
  if (op === "reset") {
    await game.settings.set(SYSTEM_ID, "recInicio", 0);
    await game.settings.set(SYSTEM_ID, "recAcumulado", 0);
  }
}

const fmt = ms => {
  const s = Math.floor(ms / 1000);
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, "0")).join(":");
};

export function renderOSD() {
  const visible = opt("relojREC") && setting("mostrarOSD") && (grabando() || setting("recAcumulado") > 0 || setting("directo"));
  if (!visible) { osd?.remove(); osd = null; clearInterval(osdTimer); osdTimer = null; return; }
  if (!osd) {
    osd = document.createElement("div");
    osd.id = "detv-osd";
    document.body.appendChild(osd);
    osd.addEventListener("click", () => { if (game.user.isGM) rec("toggle"); });
  }
  osd.dataset.pos = setting("posicionOSD") || "abajo";
  const pintar = () => {
    const canal = canalActivo();
    const on = grabando();
    osd.classList.toggle("on", on);
    osd.classList.toggle("directo", setting("directo"));
    osd.innerHTML = `<span class="osd-rec"><i></i>${on ? "REC" : "PAUSA"}</span><span class="osd-time">${fmt(tiempoGrabado())}</span>
      ${canal ? `<span class="osd-canal">${esc(canal.name)}</span>` : ""}
      ${directo.activo() ? `<span class="osd-live">${tr("dark-explorers.UI.EnDirecto2")}</span>${opt("directoFuente") === "twitch" ? "" : `<span class="osd-viewers"><i class="fa-solid fa-eye"></i> ${directo.espectadores.toLocaleString("es-ES")}</span>`}` : ""}
      <span class="osd-bat"><b></b><b></b><b></b></span>`;
    if (game.user.isGM) osd.dataset.tooltip = tr("dark-explorers.UI.ClicGrabarPausar");
  };
  pintar();
  clearInterval(osdTimer);
  osdTimer = setInterval(pintar, 1000);
}

/* ============================================================ */
/*  Drenaje colectivo de EM                                     */
/* ============================================================ */

export async function drenaje() {
  if (!game.user.isGM || !opt("herramientasProductor")) return;
  const data = await formDialog({
    title: tr("dark-explorers.UI.PerdidaColectivaDeEstabilidadMental"),
    content: `<div class="detv-form">
      <div class="form-group"><label>${tr("dark-explorers.UI.EmQueSePierde")}</label><input type="number" name="n" value="1" min="1"></div>
      <div class="form-group"><label>${tr("dark-explorers.UI.AfectaA")}</label><select name="quien">
        <option value="escena">${tr("dark-explorers.UI.InvestigadoresEnLaEscena")}</option>
        <option value="seleccion">${tr("dark-explorers.UI.TokensSeleccionados")}</option>
        <option value="todos">${tr("dark-explorers.UI.TodosLosInvestigadores")}</option></select></div>
      <div class="form-group stacked"><label>${tr("dark-explorers.UI.Motivo")}</label><input type="text" name="motivo" placeholder="${tr("dark-explorers.UI.TiempoEnLaZonaDeInfluencia")}"></div></div>`,
    ok: "Aplicar", icon: "fa-solid fa-brain"
  });
  if (!data) return;
  const n = Math.abs(Number(data.n) || 1);
  let actores = [];
  if (data.quien === "escena") actores = canvas?.scene?.tokens?.map(t => t.actor) ?? [];
  else if (data.quien === "seleccion") actores = canvas?.tokens?.controlled?.map(t => t.actor) ?? [];
  else actores = game.actors.filter(a => a.type === "investigador");
  actores = [...new Set(actores.filter(a => a?.type === "investigador" && !a.system.estado.muerto))];
  if (!actores.length) return ui.notifications.warn(tr("dark-explorers.UI.NoHayInvestigadoresALosQue"));
  const filas = [];
  for (const a of actores) {
    const antes = a.system.em.value;
    const despues = Math.max(0, antes - n);
    await a.update({ "system.em.value": despues }, { detvSilencio: true });
    filas.push(`<li><b>${esc(a.name)}</b>: ${antes} → ${despues}${despues === 0 && antes > 0 ? ` <b class='rojo'>${tr("dark-explorers.UI.Panico3")}</b>` : ""}</li>`);
    if (despues === 0 && antes > 0) await a._avisoEM(antes, 0);
  }
  await ChatMessage.create({
    speaker: { alias: tr("dark-explorers.UI.LaCasa") },
    content: `<div class="detv-card detv-estado est-em"><header class="dc-head"><div><h4>${esc(data.motivo || tr("dark-explorers.UI.AlgoOsErizaLaPiel"))}</h4><span class="dc-meta">${tr("dark-explorers.UI.PerdidaColectivaNEm", { n })}</span></div></header><ul class="detv-lista">${filas.join("")}</ul></div>`
  });
}

/* ============================================================ */
/*  Evento paranormal aleatorio                                 */
/* ============================================================ */

export async function eventoAleatorio() {
  if (!game.user.isGM) return;
  if (!opt("eventosParanormales")) return ui.notifications.info(tr("dark-explorers.UI.LosEventosParanormalesEstanDesactivadosE"));
  const r = await new Roll("1d12").evaluate();
  const texto = EVENTOS[r.total - 1];
  return ChatMessage.create({
    whisper: gmIds(), rolls: [r], speaker: { alias: tr("dark-explorers.UI.EventoParanormal") }, sound: CONFIG.sounds.dice,
    content: `<div class="detv-card detv-evento"><header class="dc-head"><div><h4>${tr("dark-explorers.UI.EventoParanormal")}</h4><span class="dc-meta">${tr("dark-explorers.UI.SoloProductor1d12Total", { total: r.total })}</span></div></header><p class="dc-texto">${esc(texto)}</p></div>`
  });
}

/* ============================================================ */
/*  Recordatorio de actividad (el ente crece con el tiempo)      */
/* ============================================================ */

let _ultimoTramo = null;
export function iniciarRecordatorios() {
  if (!game.user.isGM) return;
  setInterval(async () => {
    const min = Number(opt("recordatorioMin")) || 0;
    if (!min || !grabando() || !isResponsibleGM()) return;
    const tramo = Math.floor(tiempoGrabado() / (min * 60000));
    if (_ultimoTramo === null) { _ultimoTramo = tramo; return; }
    if (tramo <= _ultimoTramo) return;
    _ultimoTramo = tramo;
    await ChatMessage.create({
      whisper: gmIds(), speaker: { alias: tr("dark-explorers.UI.RecordatorioDelProductor") },
      flags: { [SYSTEM_ID]: { card: "recordatorio", usado: {} } },
      content: `<div class="detv-card detv-recordatorio"><header class="dc-head"><div><h4>${tr("dark-explorers.UI.ElEnteSeVuelveMasActivo")}</h4><span class="dc-meta">${tr("dark-explorers.UI.RecMinMinDeGrabacion", { min: tramo * min })}</span></div></header>
        <p class="dc-texto">${tr("dark-explorers.UI.CuantoMasTiempoPasanEnSu")}</p>
        <footer class="dc-btns"><button type="button" data-gm-only data-detv-action="rec-actividad"><i class="fa-solid fa-arrow-up"></i> ${tr("dark-explorers.UI.N1Actividad")}</button>
        ${opt("herramientasProductor") ? `<button type="button" data-gm-only data-detv-action="rec-drenaje"><i class="fa-solid fa-brain"></i> ${tr("dark-explorers.UI.EmColectiva")}</button>` : ""}</footer></div>`
    });
  }, 20000);
}
