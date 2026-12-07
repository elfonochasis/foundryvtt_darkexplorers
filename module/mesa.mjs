/**
 * Herramientas de mesa: caza interactiva, reloj REC, chat del directo, drenaje colectivo y eventos.
 */
import { DETV, SYSTEM_ID, SOCKET } from "./config.mjs";
import { setting, render, formDialog, gmIds, esc, isResponsibleGM, audioCtx, volume, opt } from "./util.mjs";
import * as fx from "./fx.mjs";
import { EVENTOS } from "./data/phasmo.mjs";
import { canalActivo } from "./canal.mjs";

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
      directo.reaccionar(data.evento);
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
    if (!opt("cazaInteractiva")) return ui.notifications.info("La alerta de caza interactiva está desactivada en «Reglas opcionales y extras».");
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
        { accion: "esconderse", atributo: "per", label: "Me escondo", icon: "fa-solid fa-door-closed", hint: "PER: encontrar un escondite a tiempo" },
        { accion: "huir", atributo: "cue", label: "Huyo", icon: "fa-solid fa-person-running", hint: "CUE: correr hacia la salida" },
        { accion: "silencio", atributo: "con", label: "Contengo la respiración", icon: "fa-solid fa-volume-xmark", hint: "CON: apagar equipo y no hacer ruido" },
        { accion: "proteger", atributo: "con", label: "Uso una protección", icon: "fa-solid fa-cross", hint: "Crucifijo, incienso, sal… (el productor decide)" }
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
      if (game.user.isGM) ChatMessage.create({ whisper: gmIds(), speaker: { alias: "Productor" }, content: `<div class="detv-card detv-mini"><b>La caza ha terminado.</b> Decide si el ente vuelve a alerta o sigue cazando.</div>` });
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
    if (!actor) return ui.notifications.warn("Asigna un investigador a tu usuario para reaccionar a la caza.");
    this.el.querySelectorAll("[data-caza]").forEach(x => x.classList.toggle("elegido", x === b));
    this.el.querySelectorAll(".caza-opciones button").forEach(x => (x.disabled = true));
    const label = b.dataset.label;
    if (a === "esconderse") await actor.toggleStatusEffect("escondido", { active: true });
    if (a === "proteger") {
      await ChatMessage.create({ speaker: ChatMessage.getSpeaker({ actor }), content: `<div class="detv-card detv-mini"><b>${esc(actor.name)}</b> usa una protección durante la caza. El productor decide si funciona.</div>` });
    } else {
      await actor.tirarAtributo(b.dataset.atributo, { rapido: true, label: `Caza: ${label}` });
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
  const pintar = () => {
    const canal = canalActivo();
    const on = grabando();
    osd.classList.toggle("on", on);
    osd.classList.toggle("directo", setting("directo"));
    osd.innerHTML = `<span class="osd-rec"><i></i>${on ? "REC" : "PAUSA"}</span><span class="osd-time">${fmt(tiempoGrabado())}</span>
      ${canal ? `<span class="osd-canal">${esc(canal.name)}</span>` : ""}
      ${directo.activo() ? `<span class="osd-live">EN DIRECTO</span><span class="osd-viewers"><i class="fa-solid fa-eye"></i> ${directo.espectadores.toLocaleString("es-ES")}</span>` : ""}
      <span class="osd-bat"><b></b><b></b><b></b></span>`;
    if (game.user.isGM) osd.dataset.tooltip = "Clic: grabar / pausar";
  };
  pintar();
  clearInterval(osdTimer);
  osdTimer = setInterval(pintar, 1000);
}

/* ============================================================ */
/*  Chat del directo                                            */
/* ============================================================ */

const NICKS_A = ["Ghost", "Sombra", "Luna", "Txus", "Mari", "Pakito", "Nerea", "Dani", "Cris", "Lore", "Iker", "Alba", "Paranormal", "Cazador", "Ouija", "Espectro", "Brujita", "Miedica", "Nocturno", "Gallego", "Maño", "Andaluza", "Vasco", "Canario"];
const NICKS_B = ["_666", "TV", "_88", "Hunter", "Fan", "_xD", "_oficial", "_ES", "2004", "_99", "Lover", "_Tarot", "_Misterio", "Explorer", "_Noche", ""];
const COMENTARIOS = {
  general: ["¿Desde dónde emitís?", "Saludos desde Cuenca 👋", "Primera vez que os veo, qué mal rollo el sitio", "¡¡Activad la campanita!!", "Esto es más falso que un billete de 7 €", "Yo no entraría ahí ni de broma", "¿Habéis traído el EMF?", "Pon la visión nocturna", "Qué silencio más incómodo…", "Mi abuela decía que ahí pasaron cosas", "Dadle like para que salga el fantasma", "La de la cámara tiembla más que yo", "¿Alguien más ha visto eso en la esquina?", "Preguntadle su nombre", "Hola desde Argentina 🇦🇷", "Esto lo veo con todas las luces encendidas", "Llevo 20 min y no ha pasado nada 😴", "No os separéis por favor", "¿Eso era una voz o el viento?", "Estoy en clase viendo esto jajaja"],
  parpadeo: ["¡¡LAS LUCES!!", "¿¿Habéis visto el parpadeo??", "Eso no es el cableado, chavales", "Uuuuh", "Corred 😱", "Me he caído de la silla"],
  interferencia: ["Se ha ido la imagen?", "¿Qué ha sido esa estática?", "Ha dicho algo en la radio!!", "Rebobinad eso", "Lo he oído, ha dicho «fuera»"],
  escalofrio: ["Se ve el vaho!!", "Qué frío debe de hacer ahí", "Mirad la cara de la chica", "Eso es el ente, seguro", "Brrr"],
  golpe: ["¿Qué ha sido ese golpe?", "¡¡ARRIBA!!", "Hay alguien más en la casa", "Os juro que he saltado", "Clip it, clip it"],
  emf: ["¡¡CINCO!! ¡¡EL EMF A CINCO!!", "Está justo ahí", "Le está pitando todo", "Eso es prueba sí o sí"],
  caza: ["SALID DE AHÍ", "CORRED CORRED CORRED", "ESCONDEOS", "😱😱😱", "No respiréis", "Apagad la linterna!!!", "Se acabó el canal", "Llamad a alguien", "NO MIRÉIS ATRÁS"],
  pifia: ["Jajaja qué torpe", "Se ha caído jajaja", "F", "Eso va al vídeo de fails"],
  critico: ["¡¡Qué crack!!", "BRUTAL", "Eso es contenido", "Toma ya", "GOAT"],
  exito: ["Bien visto", "¡Eso es!", "Muy bien", "👏👏"],
  fallo: ["Uff casi", "Otra vez", "Nada…"]
};

export const directo = {
  el: null, timer: null, espectadores: 0,

  activo() { return opt("directoChat") && setting("directo") && setting("mostrarDirecto"); },

  render() {
    if (!this.activo()) { this.el?.remove(); this.el = null; clearTimeout(this.timer); this.timer = null; return; }
    const subs = canalActivo()?.system.suscriptores ?? 50;
    this.espectadores ||= Math.max(7, Math.round(subs * (0.15 + Math.random() * 0.15)));
    if (!this.el) {
      this.el = document.createElement("section");
      this.el.id = "detv-directo";
      this.el.innerHTML = `<header><span class="live">● EN DIRECTO</span><span class="viewers"></span><a class="plegar"><i class="fa-solid fa-minus"></i></a></header><ol class="msgs"></ol>`;
      this.el.querySelector(".plegar").addEventListener("click", () => this.el.classList.toggle("plegado"));
      document.body.appendChild(this.el);
      this._programar();
    }
    this._viewers();
  },

  _viewers() {
    const v = this.el?.querySelector(".viewers");
    if (v) v.innerHTML = `<i class="fa-solid fa-eye"></i> ${this.espectadores.toLocaleString("es-ES")}`;
  },

  _programar() {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      if (!this.el) return;
      this.decir("general");
      const subs = canalActivo()?.system.suscriptores ?? 50;
      const base = Math.max(7, Math.round(subs * 0.25));
      this.espectadores = Math.max(3, Math.round(this.espectadores + (base - this.espectadores) * 0.1 + (Math.random() - 0.5) * Math.max(4, base * 0.06)));
      this._viewers();
      this._programar();
    }, 3000 + Math.random() * 5000);
  },

  decir(tipo, n = 1) {
    if (!this.el) return;
    const pool = COMENTARIOS[tipo] ?? COMENTARIOS.general;
    const ol = this.el.querySelector(".msgs");
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        if (!this.el) return;
        const nick = NICKS_A[Math.floor(Math.random() * NICKS_A.length)] + NICKS_B[Math.floor(Math.random() * NICKS_B.length)];
        const hue = Math.floor(Math.random() * 360);
        const li = document.createElement("li");
        li.innerHTML = `<b style="color:hsl(${hue} 80% 65%)">${esc(nick)}</b> ${esc(pool[Math.floor(Math.random() * pool.length)])}`;
        ol.appendChild(li);
        while (ol.children.length > 40) ol.firstChild.remove();
        ol.scrollTop = ol.scrollHeight;
      }, i * (250 + Math.random() * 400));
    }
  },

  /** Reacción local a un evento (efecto, tirada, caza). */
  reaccionar(evento) {
    if (!this.el) return;
    const intensidad = { caza: 8, parpadeo: 4, golpe: 4, emf: 4, interferencia: 3, escalofrio: 3, pifia: 2, critico: 3, exito: 1, fallo: 1 }[evento] ?? 1;
    this.decir(evento, intensidad);
    if (["caza", "parpadeo", "golpe", "emf", "critico"].includes(evento)) {
      this.espectadores = Math.round(this.espectadores * (1.05 + Math.random() * 0.15));
      this._viewers();
    }
  },

  /** Reacción en todos los clientes. */
  emitir(evento) {
    game.socket.emit(SOCKET, { type: "directo", evento });
    this.reaccionar(evento);
  }
};

/* ============================================================ */
/*  Drenaje colectivo de EM                                     */
/* ============================================================ */

export async function drenaje() {
  if (!game.user.isGM || !opt("herramientasProductor")) return;
  const data = await formDialog({
    title: "Pérdida colectiva de Estabilidad Mental",
    content: `<div class="detv-form">
      <div class="form-group"><label>EM que se pierde</label><input type="number" name="n" value="1" min="1"></div>
      <div class="form-group"><label>Afecta a</label><select name="quien">
        <option value="escena">Investigadores en la escena</option>
        <option value="seleccion">Tokens seleccionados</option>
        <option value="todos">Todos los investigadores</option></select></div>
      <div class="form-group stacked"><label>Motivo</label><input type="text" name="motivo" placeholder="Tiempo en la zona de influencia, una aparición…"></div></div>`,
    ok: "Aplicar", icon: "fa-solid fa-brain"
  });
  if (!data) return;
  const n = Math.abs(Number(data.n) || 1);
  let actores = [];
  if (data.quien === "escena") actores = canvas?.scene?.tokens?.map(t => t.actor) ?? [];
  else if (data.quien === "seleccion") actores = canvas?.tokens?.controlled?.map(t => t.actor) ?? [];
  else actores = game.actors.filter(a => a.type === "investigador");
  actores = [...new Set(actores.filter(a => a?.type === "investigador" && !a.system.estado.muerto))];
  if (!actores.length) return ui.notifications.warn("No hay investigadores a los que aplicar la pérdida.");
  const filas = [];
  for (const a of actores) {
    const antes = a.system.em.value;
    const despues = Math.max(0, antes - n);
    await a.update({ "system.em.value": despues }, { detvSilencio: true });
    filas.push(`<li><b>${esc(a.name)}</b>: ${antes} → ${despues}${despues === 0 && antes > 0 ? " <b class='rojo'>¡PÁNICO!</b>" : ""}</li>`);
    if (despues === 0 && antes > 0) await a._avisoEM(antes, 0);
  }
  await ChatMessage.create({
    speaker: { alias: "La casa" },
    content: `<div class="detv-card detv-estado est-em"><header class="dc-head"><div><span class="dc-kicker">Pérdida colectiva · −${n} EM</span><h4>${esc(data.motivo || "Algo os eriza la piel…")}</h4></div></header><ul class="detv-lista">${filas.join("")}</ul></div>`
  });
}

/* ============================================================ */
/*  Evento paranormal aleatorio                                 */
/* ============================================================ */

export async function eventoAleatorio() {
  if (!game.user.isGM) return;
  if (!opt("eventosParanormales")) return ui.notifications.info("Los eventos paranormales están desactivados en «Reglas opcionales y extras».");
  const r = await new Roll("1d12").evaluate();
  const texto = EVENTOS[r.total - 1];
  return ChatMessage.create({
    whisper: gmIds(), rolls: [r], speaker: { alias: "Evento paranormal" }, sound: CONFIG.sounds.dice,
    content: `<div class="detv-card detv-evento"><header class="dc-head"><div><span class="dc-kicker">Solo productor · 1d12 = ${r.total}</span><h4>Evento paranormal</h4></div></header><p class="dc-texto">${esc(texto)}</p></div>`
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
      whisper: gmIds(), speaker: { alias: "Recordatorio del productor" },
      flags: { [SYSTEM_ID]: { card: "recordatorio", usado: {} } },
      content: `<div class="detv-card detv-recordatorio"><header class="dc-head"><div><span class="dc-kicker">REC · ${tramo * min} min</span><h4>El ente se vuelve más activo</h4></div></header>
        <p class="dc-texto">Cuanto más tiempo pasan en su zona, más interactúan y menos EM tienen, más activo debe estar el ente.</p>
        <footer class="dc-btns"><button type="button" data-gm-only data-detv-action="rec-actividad"><i class="fa-solid fa-arrow-up"></i> +1 actividad</button>
        ${opt("herramientasProductor") ? `<button type="button" data-gm-only data-detv-action="rec-drenaje"><i class="fa-solid fa-brain"></i> −EM colectiva</button>` : ""}</footer></div>`
    });
  }, 20000);
}
